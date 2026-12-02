// EGVOX ARCADE: film assembly. Stage ⇄ game through the camera monitor, reels, tiles, replay, events, texts.
import { clamp, lerp, seg, eo, ei, eio, back, hash, TAU } from '/core/lib.js';
import { SEGS, DUR, GAMES, R, livesAt, segAt, prevSeg, nextSeg, levelOf, readT, VO_AT } from './timeline.js';
import { P, toon, rr, circle, outlined, SCR, sunburst, monitor, host, battery, badge, recButton, card, cardBox, command, stamp, timer } from './toon.js';
import { geom, drawHero, RAKA } from './hero.js';
import { W, H, mk, TX, initTextures, crayon, paper, ink, blue, pixel, riso } from './games1.js';
import { term, swiss, wood, pop, bit, boss } from './games2.js';

const SCENES = { crayon, paper, ink, blue, pixel, riso, term, swiss, wood, pop, bit };
// official logo + UI/UX mockups (assets/)
const IMG = {};
const UI_KEYS = ['mk_landing', 'mk_annot_contoh', 'mk_freelancer', 'mk_market_desk', 'mk_catalog_desk', 'mk_detail_proj', 'mk_register', 'mk_vendor_ws', 'mk_workspace', 'mk_upload', 'mk_annot_ws', 'mk_ent_dash', 'mk_admin', 'mk_ops_annot', 'mk_ops_consent', 'mk_ops_qa', 'mk_ops_delivery', 'mk_ops_dash'];
const loadImg = (k, src) => new Promise(res => { const im = new Image(); im.onload = () => { IMG[k] = im; res(); }; im.onerror = () => res(); im.src = src; });
const IMG_READY = Promise.all([loadImg('logo', 'assets/logo_egvox_alpha.png'), ...UI_KEYS.map(k => loadImg(k, `assets/ui/${k}.jpg`))]);
const UI_LABEL = { mk_annot_contoh: 'Contoh data annotation', mk_market_desk: 'Marketplace EgvoX', mk_detail_proj: 'Detail Project · spesifikasi', mk_catalog_desk: 'Katalog Project', mk_ops_consent: 'ops · Review Konten & Consent', mk_upload: 'app · Upload privat', mk_ops_annot: 'ops · Annotation Workspace', mk_annot_ws: 'app · Workspace Annotator', mk_ops_qa: 'ops · Quality Assurance', mk_freelancer: 'Katalog Freelancer · tanpa harga', mk_vendor_ws: 'app · Vendor Workspace', mk_ops_delivery: 'ops · Packaging & Delivery' };

// draw a UI mockup inside a rect: landscape covers with a slow push-in, portrait (phone) sits in a device frame and scrolls
export function uiShot(ctx, key, lt, R = SCR, o = {}) {
  const im = IMG[key]; if (!im) return;
  ctx.save(); ctx.beginPath(); ctx.rect(R.x, R.y, R.w, R.h); ctx.clip();
  ctx.fillStyle = '#e8f4f3'; ctx.fillRect(R.x, R.y, R.w, R.h);
  ctx.strokeStyle = 'rgba(2,127,134,.12)'; ctx.lineWidth = 2; for (let x = R.x; x < R.x + R.w; x += 40) { ctx.beginPath(); ctx.moveTo(x, R.y); ctx.lineTo(x, R.y + R.h); ctx.stroke(); }
  const ar = im.width / im.height, k = 1 + .07 * clamp(lt / 6);
  if (ar > 1.15) {
    const sc = Math.max(R.w / im.width, R.h / im.height) * k * (ar < 1.6 ? 1 : 1);
    const w = im.width * sc, h = im.height * sc;
    ctx.drawImage(im, R.x + (R.w - w) / 2, R.y + (R.h - h) * clamp(.5 - .0), w, h);
  } else {
    const ph = R.h * .94, sc = R.w * .42 / im.width, h = im.height * sc, w = im.width * sc;
    const scroll = h > ph ? (h - ph) * clamp((lt - .6) / 5) : 0;
    const x = R.x + (R.w - w) / 2, y = R.y + R.h * .03;
    ctx.save(); ctx.beginPath(); ctx.roundRect(x - 12, y - 12, w + 24, ph + 24, 26); ctx.fillStyle = '#0c1416'; ctx.fill();
    ctx.beginPath(); ctx.roundRect(x, y, w, ph, 16); ctx.clip(); ctx.drawImage(im, x, y - scroll, w, h); ctx.restore();
  }
  if (UI_LABEL[key] && !o.nolabel) { ctx.font = '22px "Lilita One"'; const tw = ctx.measureText(UI_LABEL[key]).width; ctx.fillStyle = 'rgba(2,127,134,.92)'; ctx.beginPath(); ctx.roundRect(R.x + 16, R.y + R.h - 50, tw + 30, 36, 18); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(UI_LABEL[key], R.x + 31, R.y + R.h - 24); }
  ctx.restore();
}
export const logo = (ctx, cx, cy, w) => { const im = IMG.logo; if (!im) return; const h = w * im.height / im.width; ctx.drawImage(im, cx - w / 2, cy - h / 2, w, h); };
const cv = document.getElementById('c'), g = cv.getContext('2d');
const GC = mk(W, H), gc = GC.getContext('2d');           // full-res game buffer
const beatOf = s => 60 / R[s.r].bpm;

// ───────── game frames ─────────
const THUMB = new Map();
function drawGame(ctx, s, lt, thumbs) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const r = s.medium === 'boss' ? boss(ctx, lt, s, thumbs || {}) : SCENES[s.medium](ctx, lt, s);
  ctx.restore(); return r || {};
}
function thumb(s, lt) {                                        // half-res cached frame
  const key = s.id + '@' + lt.toFixed(3); if (THUMB.has(key)) return THUMB.get(key);
  drawGame(gc, s, lt); const c = mk(960, 540); c.getContext('2d').drawImage(GC, 0, 0, 960, 540); THUMB.set(key, c); return c;
}
const lastThumb = s => thumb(s, (s.t1 - s.t0) - 1 / 48);
const mediumThumbs = () => { const o = {}; for (const s of GAMES) if (s.medium !== 'boss' && !o[s.medium]) o[s.medium] = lastThumb(s); return o; };
let MT = null;

// ───────── the stage (home look) ─────────
function drawStage(ctx, t, s, screenFn, o = {}) {
  const dark = o.dark || 0;
  sunburst(ctx, t, 0);
  monitor(ctx, t, { rec: o.rec, logo });
  // screen content
  ctx.save(); rr(ctx, SCR.x, SCR.y, SCR.w, SCR.h, 10); ctx.clip(); screenFn(ctx); ctx.restore();
  // host
  const bpm = R[s.r].bpm;
  host(ctx, 270, 600, t, { bpm, still: o.still, cheer: o.cheer, worry: o.worry, point: o.point, look: .6 });
  // HUD furniture
  battery(ctx, 1600, 290, livesAt(t), t, o.crackU ?? -1);
  badge(ctx, 1730, 150, o.level || '1');
  recButton(ctx, 1725, 560, o.press || 0);
  if (dark) { // lights cut to one top spot on the host
    ctx.save(); ctx.fillStyle = `rgba(0,0,0,${.8 * dark})`; ctx.beginPath(); ctx.rect(0, 0, W, H);
    ctx.moveTo(270 + 230, 800); ctx.ellipse(270, 800, 230, 60, 0, 0, TAU); ctx.rect(SCR.x - 8, SCR.y - 8, SCR.w + 16, SCR.h + 16); ctx.moveTo(270 + 120, 0); ctx.lineTo(270 + 120, 0); ctx.fill('evenodd');
    const gr = ctx.createLinearGradient(0, 0, 0, 800); gr.addColorStop(0, `rgba(255,240,200,${.0})`); gr.addColorStop(1, `rgba(255,240,200,${.18 * dark})`);
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(200, 0); ctx.lineTo(340, 0); ctx.lineTo(520, 800); ctx.lineTo(20, 800); ctx.fill(); ctx.restore();
  }
}
const currentLevel = t => { let lv = '1-1'; for (const s of GAMES) if (t >= s.t0) lv = levelOf(s); else { lv = levelOf(s); break; } return lv; };

function titleScreen(ctx) {
  ctx.fillStyle = '#ffffff'; ctx.fillRect(SCR.x, SCR.y, SCR.w, SCR.h);
  ctx.fillStyle = '#e8f4f3'; for (let i = 0; i < 14; i++) ctx.fillRect(SCR.x + i * 60, SCR.y, 2, SCR.h);
  ctx.save(); ctx.textAlign = 'center';
  logo(ctx, 960, SCR.y + 150, 520);
  ctx.font = '72px Titan'; ctx.fillStyle = P.orange; ctx.fillText('ARCADE', 960, SCR.y + 300);
  ctx.font = '40px "Lilita One"'; ctx.fillStyle = P.ink; ctx.fillText('Belajar Egocentric Video & Marketplace EgvoX', 960, SCR.y + 350);
  ctx.restore();
}
function staticScreen(ctx, t) { ctx.fillStyle = '#0a1214'; ctx.fillRect(SCR.x, SCR.y, SCR.w, SCR.h); for (let i = 0; i < 220; i++) { const x = SCR.x + hash(i + Math.floor(t * 24) * 3.1) * SCR.w, y = SCR.y + hash(i * 7.7 + Math.floor(t * 24)) * SCR.h; ctx.fillStyle = `rgba(200,240,240,${hash(i * 1.3) * .5})`; ctx.fillRect(x, y, 30, 3); } }

// camera move between stage and screen: u=0 stage wide, u=1 screen fills frame
function screenZoom(ctx, u, drawFn) {
  const sc = lerp(1, W / SCR.w, u), cx = SCR.x + SCR.w / 2, cy = SCR.y + SCR.h / 2;
  const tx = lerp(0, W / 2 - cx * sc, u) + (1 - u) * (cx - cx * sc) * 0, ty = lerp(0, H / 2 - cy * sc, u);
  ctx.save(); ctx.setTransform(sc, 0, 0, sc, u ? tx : 0, u ? ty : 0); drawFn(); ctx.restore();
}

// ───────── segment renderers ─────────
function renderGame(t, s) {
  const lt = t - s.t0, B = beatOf(s);
  const info = drawGame(g, s, lt, MT);
  const hold = Math.min(1.1, B * 1.4);
  command(g, s.cmd, lt, hold);
  if (s.medium !== 'boss') timer(g, lt, s.beats, B);
  // cold open guard: nothing more
}

function renderReplay(t, s) {
  const lt = t - s.t0, src = s.src, D = src.t1 - src.t0, B = beatOf(s);
  const freeze = lt < 3 / 24;
  const st = D * (src.medium === 'riso' ? .36 : .38) + (freeze ? 0 : (lt - 3 / 24) * .5);
  drawGame(gc, src, Math.min(st, D - .01));
  const info = { focus: src.medium === 'riso' ? [1250, 470] : [700, 560] };
  const k = lerp(1, 1.4, eo(seg(lt, .1, .8)));
  g.save(); g.translate(960, 540); g.scale(k, k); g.translate(-lerp(960, info.focus[0], .5), -lerp(540, info.focus[1], .5)); g.drawImage(GC, 0, 0); g.restore();
  // letterbox + caption in the medium's own type
  g.fillStyle = '#000'; g.fillRect(0, 0, W, 110); g.fillRect(0, H - 150, W, 150);
  g.save(); g.textAlign = 'center';
  if (src.medium === 'riso') { g.font = '900 70px Inter'; g.fillStyle = '#ff48b0'; }
  else { g.font = '900 64px Inter'; g.fillStyle = '#f1ead7'; }
  g.fillText(s.cap, 960, H - 50);
  g.font = '700 40px Inter'; g.fillStyle = '#fff'; g.textAlign = 'right'; g.fillText('INSTANT REPLAY  ×0.5', W - 60, 72);
  g.restore();
  command(g, src.cmd, 99, 0.1);       // tag stays in the corner (the fuse is hidden by the letterbox)
}

function renderStage(t, s) {
  const lt = t - s.t0, D = s.t1 - s.t0, B = beatOf(s);
  const pv = prevSeg(s), nx = nextSeg(s);
  const fromGame = pv && (pv.k === 'game');
  const toGame = nx && nx.k === 'game';
  const IN = s.pull ? .6 : .33, PUSH = .25;
  const failed = pv && pv.k === 'replay';
  const pg = fromGame ? pv : failed ? pv.src : null;
  const screen = ctx => {
    if (toGame && lt > D - .7) { const th = thumb(nx, 0); ctx.drawImage(th, SCR.x, SCR.y, SCR.w, SCR.h); outlined(ctx, 'SIAP?', 960, SCR.y + SCR.h - 40, { font: '64px Titan', lw: 12 }); return; }
    if (s.title && (lt > 1.0 || !pg)) { titleScreen(ctx); return; }
    const uiAt = pg ? 1.25 : .2;
    if (s.ui && lt >= uiAt) { if (lt < uiAt + .12) { staticScreen(ctx, t); return; } uiShot(ctx, s.ui, lt - uiAt); return; }
    if (pg) { ctx.drawImage(lastThumb(pg), SCR.x, SCR.y, SCR.w, SCR.h); stamp(ctx, pg.ok, SCR.x + SCR.w - 150, SCR.y + 150, lt - IN * .8, .9); return; }
    staticScreen(ctx, t);
  };
  const crackU = s.lose ? seg(lt, .2, 1.4) : -1;
  const opts = { level: currentLevel(t), dark: s.spot ? seg(lt, 0, .3) : 0, still: s.spot || (s.lose && lt < 1.6), worry: !!s.lose || s.spot, cheer: s.win, crackU, press: toGame ? seg(lt, D - .45, D - .32) - seg(lt, D - .3, D - .2) : 0 };
  let u = 0;
  if (lt < IN && pg) u = 1 - eio(lt / IN);
  if (toGame && lt > D - PUSH) u = ei((lt - (D - PUSH)) / PUSH);
  if (u > 0) {
    screenZoom(g, u, () => drawStage(g, t, s, screen, opts));
    if (u > .85 && toGame && lt > D - PUSH) { g.save(); g.globalAlpha = seg(u, .85, 1); drawGame(gc, nx, 0); g.drawImage(GC, 0, 0); g.restore(); }
    if (u > .85 && lt < IN && pg) { g.save(); g.globalAlpha = seg(u, .85, 1); g.drawImage(lastThumb(pg), 0, 0, W, H); g.restore(); }
  } else drawStage(g, t, s, screen, opts);
  // win confetti
  if (s.win) confetti(t - s.t0);
  // host cards
  for (const c of s.cards) {
    if (lt < c.a || lt > c.b + .2) continue;
    const u2 = seg(lt, c.a, c.a + .25), out = 1 - seg(lt, c.b, c.b + .2);
    if (u > .02) continue;
    card(g, c.txt, 960, 930, u2 >= 1 ? 2 : u2, { alpha: out });
  }
}

function confetti(lt) {
  for (let i = 0; i < 90; i++) { const x = hash(i) * W + Math.sin(lt * 2 + i) * 40, y = ((hash(i * 3.3) * 1200 + lt * (220 + hash(i * 7) * 200)) % 1250) - 100;
    g.save(); g.translate(x, y); g.rotate(lt * 4 + i); g.fillStyle = [P.orange, P.gold, P.teal, P.green, '#ff6bb5'][i % 5]; g.fillRect(-10, -6, 20, 12); g.restore(); }
}

function renderSpeed(t, s) {
  const lt = t - s.t0, B = beatOf(s), D = s.t1 - s.t0;
  // three reels of earlier game frames, stopping one per beat on SPEED | UP | !
  const done = GAMES.filter(gm => gm.t1 <= t && gm.medium !== 'boss');
  const words = ['SPEED', 'UP', '!'];
  for (let col = 0; col < 3; col++) {
    const x0 = col * 640, stopAt = (2 + col) * B;
    g.save(); g.beginPath(); g.rect(x0, 0, 640, H); g.clip();
    const spin = lt < stopAt; const off = spin ? lt * 5200 : stopAt * 5200;
    const tile = 540;
    for (let k = -1; k < 4; k++) {
      const y = ((k * tile + off) % (tile * 3)) - tile;
      const idx = Math.abs(Math.floor((k * tile + off) / (tile * 3)) * 3 + k + col) % Math.max(1, done.length);
      if (!spin && k === 1) continue;
      if (done.length) g.drawImage(lastThumb(done[idx]), x0 - 160, y, 960, 540);
    }
    if (spin) { g.fillStyle = 'rgba(5,59,63,.35)'; g.fillRect(x0, 0, 640, H); }
    else { // stopped on the word tile (bounce)
      const k = back(seg(lt, stopAt, stopAt + .12), 2.4);
      g.fillStyle = col === 2 ? P.orange : P.gold; g.fillRect(x0, 270, 640, 540);
      g.save(); g.translate(x0 + 320, 620); g.scale(k, k); outlined(g, words[col], 0, 0, { font: (col === 0 ? 150 : 200) + 'px Titan', lw: 22, shadow: P.ink, sd: [8, 12] }); g.restore();
    }
    g.fillStyle = P.ink; g.fillRect(x0 + 632, 0, 16, H);
    g.restore();
  }
  // final beats: snap back to stage with the banner flying out
  if (lt > 5 * B) {
    const s2 = nextSeg(s);
    drawStage(g, t, s, ctx => staticScreen(ctx, t), { level: `${s.r}-1` });
    command(g, 'SPEED UP!', lt - 5 * B, .3, { fly: true, burst: P.orange });
  }
}

function renderHush(t, s) {        // the silence before the boss: one top spot, heartbeat, host frozen
  const lt = t - s.t0;
  drawStage(g, t, s, ctx => staticScreen(ctx, t), { level: 'BOSS', dark: 1, still: true, worry: true });
  const B = beatOf(s), ph = (lt % B) / B, beat = ph < .15 ? 1 + Math.sin(ph / .15 * Math.PI) * .12 : 1;
  g.save(); g.translate(960, 430); g.scale(beat, beat); outlined(g, 'BOSS STAGE', 0, 40, { font: '150px Titan', lw: 22, fill: P.gold, shadow: P.ink }); g.restore();
}

function renderTiles(t, s) {
  const lt = t - s.t0, B = beatOf(s);
  g.fillStyle = P.bg; g.fillRect(0, 0, W, H);
  const src = GAMES.filter(x => x.medium !== 'boss' && x.id !== 'g9b');
  for (let i = 0; i < 8; i++) {
    const col = i % 4, row = Math.floor(i / 4), x = 60 + col * 460, y = 120 + row * 440, w = 420, h = 236 * 1.6;
    const a = i * B * .5, u = seg(lt, a, a + B * .5);                      // flip in on eighth notes
    const u2 = seg(lt, 4 * B + i * .04, 4 * B + i * .04 + B * .5);        // flip again into the boss
    const flip = u < 1 ? Math.cos((1 - u) * Math.PI / 2) : u2 > 0 ? Math.abs(Math.cos(u2 * Math.PI)) : 1;
    g.save(); g.translate(x + w / 2, y + h / 2); g.scale(Math.max(.02, flip), 1);
    if (u2 > .5) { g.fillStyle = P.orange; g.fillRect(-w / 2, -h / 2, w, h); outlined(g, ['K', 'I', 'R', 'I', 'M', '!', '!', '!'][i], 0, 60, { font: '200px Titan', lw: 22 }); }
    else if (u > 0) { g.drawImage(lastThumb(src[i % src.length]), -w / 2, -h / 2, w, h); }
    g.lineWidth = 10; g.strokeStyle = P.ink; g.strokeRect(-w / 2, -h / 2, w, h);
    g.restore();
  }
}

function renderEnd(t, s) {
  const lt = t - s.t0, D = s.t1 - s.t0, B = beatOf(s);
  const zoomAt = D * .58, z = eio(seg(lt, zoomAt, zoomAt + 1.0));
  const roles = ['Video Contributor', 'Data Annotator', 'QA Specialist', 'Dataset Vendor', 'Enterprise Buyer'];
  const screen = ctx => {
    ctx.fillStyle = '#fff'; ctx.fillRect(SCR.x, SCR.y, SCR.w, SCR.h);
    ctx.save(); ctx.textAlign = 'center'; ctx.font = '54px Titan'; ctx.fillStyle = P.tealD; ctx.fillText('GABUNG DI EgvoX', 960, SCR.y + 78);
    roles.forEach((r, i) => { const u = seg(lt, .3 + i * B, .3 + i * B + .2); if (u <= 0) return; const y = SCR.y + 120 + i * 60; ctx.fillStyle = i % 2 ? P.gold : P.teal; ctx.beginPath(); ctx.roundRect(960 - 260, y, 520, 48, 24); ctx.fill(); ctx.fillStyle = P.ink; ctx.font = '34px "Lilita One"'; ctx.fillText(r, 960, y + 36); });
    ctx.restore();
  };
  if (z < 1) {
    screenZoom(g, z, () => {
      drawStage(g, t, s, screen, { level: 'OK!', cheer: lt < zoomAt, rec: true });
      // Raka finally on the home stage
      const G = geom(1460, 800, 48, { armR: [2.6, .3], armL: [.3, 0], mouth: 'grin', bob: Math.abs(Math.sin(lt * 7)) * .15 });
      drawHero(g, G, { ...RAKA, lw: 6 });
    });
    if (lt < zoomAt) card(g, 'Pilih peranmu, lalu daftar di www.egvox.com.', 960, 930, seg(lt, .4, .65) >= 1 ? 2 : seg(lt, .4, .65), { alpha: 1 - seg(lt, zoomAt - .25, zoomAt) });
  }
  if (z >= .85) {
    g.save(); g.globalAlpha = seg(z, .85, 1);
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#e8f4f3'; for (let i = 0; i < 32; i++) g.fillRect(i * 60, 0, 2, H);
    g.textAlign = 'center';
    const k = back(seg(lt, zoomAt + 1, zoomAt + 1.4), 2);
    g.save(); g.translate(960, 250); g.scale(k, k); logo(g, 0, 0, 760); g.restore();
    g.font = '46px "Lilita One"'; g.fillStyle = P.ink; if (lt > zoomAt + 1.4) g.fillText('The Human Experience Data Network for AI & Robotics', 960, 470);
    // three surfaces of the product slide up: marketplace · workspace · operations
    [['mk_landing', 340], ['mk_workspace', 960], ['mk_ops_dash', 1580]].forEach(([key, cx], i) => {
      const u = eo(seg(lt, zoomAt + 1.6 + i * .15, zoomAt + 2.1 + i * .15)); if (u <= 0) return;
      const R = { x: cx - 270, y: 560 + (1 - u) * 400, w: 540, h: 290 };
      g.fillStyle = '#0c1416'; g.beginPath(); g.roundRect(R.x - 10, R.y - 10, R.w + 20, R.h + 20, 18); g.fill();
      uiShot(g, key, 0, R, { nolabel: true });
      g.font = '30px "Lilita One"'; g.fillStyle = P.tealD; g.fillText(['Marketplace', 'Workspace', 'Data Operations'][i], cx, R.y + R.h + 46);
    });
    if (lt > zoomAt + 2.6) {
      const u = back(seg(lt, zoomAt + 2.6, zoomAt + 2.9), 2);
      g.save(); g.translate(960, 985); g.scale(u, u);
      g.fillStyle = P.tealD; g.beginPath(); g.roundRect(-760, -52, 640, 104, 52); g.fill(); g.fillStyle = '#fff'; g.font = '56px "Lilita One"'; g.fillText('www.egvox.com', -440, 20);
      // store pills (plain text: download the EgvoX app)
      [['Google Play', -20], ['App Store', 410]].forEach(([name, x]) => {
        g.fillStyle = P.ink; g.beginPath(); g.roundRect(x, -52, 360, 104, 22); g.fill();
        g.fillStyle = P.gold; g.beginPath(); g.roundRect(x + 22, -30, 44, 60, 10); g.fill(); g.fillStyle = P.ink; g.fillRect(x + 36, 18, 16, 4);
        g.fillStyle = '#cfe1e1'; g.font = '24px "Lilita One"'; g.textAlign = 'left'; g.fillText('Download di', x + 86, -8);
        g.fillStyle = '#fff'; g.font = '40px "Lilita One"'; g.fillText(name, x + 86, 32); g.textAlign = 'center'; });
      g.restore();
    }
    // REC → STOP
    const stop = lt > D - 1.6;
    g.fillStyle = stop ? P.ink : P.red; if (stop) g.fillRect(120, 90, 52, 52); else if (Math.floor(lt * 2) % 2 === 0) { g.beginPath(); g.arc(146, 116, 28, 0, TAU); g.fill(); }
    g.font = '52px "Lilita One"'; g.textAlign = 'left'; g.fillStyle = P.ink; g.fillText(stop ? 'STOP' : 'REC', 196, 134);
    g.restore();
  }
}

// ───────── frame ─────────
window.DUR = DUR;
window.render = (t) => {
  t = clamp(t, 0, DUR - 1e-4);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const s = segAt(t);
  if (s.k === 'game') renderGame(t, s);
  else if (s.k === 'replay') renderReplay(t, s);
  else if (s.k === 'stage') renderStage(t, s);
  else if (s.k === 'speed') renderSpeed(t, s);
  else if (s.k === 'hush') renderHush(t, s);
  else if (s.k === 'tiles') renderTiles(t, s);
  else if (s.k === 'end') renderEnd(t, s);
};

// ───────── events for the mixer ─────────
const EV = [];
for (const s of SEGS) {
  const B = beatOf(s), D = s.t1 - s.t0;
  EV.push({ t: +s.t0.toFixed(4), type: 'seg', k: s.k, t1: +s.t1.toFixed(4), bpm: R[s.r].bpm, key: R[s.r].key, medium: s.medium || null });
  if (s.k === 'game') {
    EV.push({ t: s.t0, type: 'stab' });
    if (s.medium === 'boss') { for (let i = 0; i < 6; i++) EV.push({ t: s.t0 + (1.5 + i * 3) * B + B * .9, type: 'piece', i }); EV.push({ t: s.t0 + D * .7, type: 'seal' }); EV.push({ t: s.t0 + D * .8, type: 'ship' }); continue; }
    const act = { crayon: [[.58, 'klik']], paper: [[.55, 'buckle'], [.38, 'paper']], ink: [], blue: [], pixel: [[.7, 'coin']], riso: [[.5, 'bonk'], [.3, 'paper']], term: [[.5, 'beep'], [.8, 'lock']], swiss: [], wood: [[s.other ? .48 : .5, s.other ? 'stampok' : 'bonk']], pop: [[.3, 'slash'], [.6, 'pow']], bit: [[.62, 'macclick'], [.68, 'ding']] }[s.medium] || [];
    for (const [f, k] of act) EV.push({ t: s.t0 + D * f, type: 'foley', k, medium: s.medium });
    if (s.medium === 'ink') for (let i = 0; i < 8; i++) { const tt = s.t0 + (Math.round(D * .25 / B) + i) * B * .5 + B * .5; if (tt < s.t0 + D * .78) EV.push({ t: tt, type: 'foley', k: 'chop' }); }
    if (s.medium === 'blue') for (let i = 0; i < 6; i++) EV.push({ t: s.t0 + D * (.36 + i * .07), type: 'foley', k: 'type' });
    if (s.medium === 'blue') EV.push({ t: s.t0 + D * .82, type: 'foley', k: 'stamp' });
    if (s.medium === 'swiss') { for (let i = 0; i < 3; i++) EV.push({ t: s.t0 + (2 + i) * B, type: 'foley', k: 'snap' }); for (let i = 0; i < 3; i++) EV.push({ t: s.t0 + (5 + i * .5) * B, type: 'foley', k: 'snap' }); }
    if (s.medium === 'crayon') EV.push({ t: s.t0 + D * .3, type: 'foley', k: 'squeak' });
    if (s.medium === 'term') for (let i = 0; i < 24; i++) EV.push({ t: s.t0 + D * (.14 + i * .025), type: 'foley', k: 'tele' });
    if (s.medium === 'pixel') for (let i = 0; i < 4; i++) EV.push({ t: s.t0 + D * (.2 + i * .065), type: 'foley', k: 'step8' });
    if (s.ok) EV.push({ t: s.t1 - B * .5, type: 'win' });
  }
  if (s.k === 'replay') { EV.push({ t: s.t0, type: 'scratch' }); }
  if (s.k === 'stage') {
    const pv = prevSeg(s);
    if (pv && (pv.k === 'game' || pv.k === 'replay')) { EV.push({ t: s.t0, type: 'whoosh', v: .6 }); EV.push({ t: s.t0 + .27, type: (pv.k === 'replay' ? false : pv.ok) ? 'stampok' : 'stampbad' }); }
    if (s.lose) EV.push({ t: s.t0 + .2, type: 'crack' });
    for (const c of s.cards) EV.push({ t: s.t0 + c.a, type: 'card' });
    const nx = nextSeg(s); if (nx && nx.k === 'game') { EV.push({ t: s.t1 - .4, type: 'trigger' }); EV.push({ t: s.t1 - .25, type: 'whoosh', v: .8 }); }
    if (s.win) EV.push({ t: s.t0 + .2, type: 'cheer' });
  }
  if (s.k === 'speed') { EV.push({ t: s.t0, type: 'reel' }); for (let i = 0; i < 3; i++) EV.push({ t: s.t0 + (2 + i) * B, type: 'reelstop' }); EV.push({ t: s.t0 + 5 * B, type: 'brassrun' }); }
  if (s.k === 'hush') for (let i = 0; i < 4; i++) EV.push({ t: s.t0 + i * B, type: 'heart' });
  if (s.k === 'tiles') { for (let i = 0; i < 8; i++) EV.push({ t: s.t0 + i * B * .5, type: 'flip' }); EV.push({ t: s.t0 + 4 * B, type: 'flipall' }); }
  if (s.k === 'end') { EV.push({ t: s.t0 + .1, type: 'cheer' }); EV.push({ t: s.t1 - 1.6, type: 'stop' }); }
}
for (const b in VO_AT) EV.push({ t: VO_AT[b], type: 'vo', n: +b });
EV.forEach(e => { e.t = +(+e.t).toFixed(4); });
EV.sort((a, b) => a.t - b.t);
window.EV = EV;

// ───────── texts for readcheck ─────────
window.TEXTS = (t) => {
  const s = segAt(t), out = [];
  if (s.k === 'stage') { const lt = t - s.t0; for (const c of s.cards) if (lt >= c.a + .25 && lt <= c.b) { const b = cardBox(g, c.txt, 960, 930); out.push({ id: 'card', text: c.txt, x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }); } }
  if (s.k === 'end') { const lt = t - s.t0, D = s.t1 - s.t0, zoomAt = D * .58;
    if (lt > .65 && lt < zoomAt - .25) { const b = cardBox(g, 'Pilih peranmu, lalu daftar di www.egvox.com.', 960, 930); out.push({ id: 'endcard', text: 'Pilih peranmu, lalu daftar di www.egvox.com.', x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }); }
    if (lt > zoomAt + 2.6) out.push({ id: 'url', text: 'www.egvox.com · Download di Google Play & App Store', x0: 160, y0: 930, x1: 1760, y1: 1040 }); }
  return out;
};

// ───────── boot ─────────
initTextures();
document.fonts.load('80px Titan'); ['80px "Lilita One"', '40px VT', '40px Arch', '40px Gochi', '700 40px Silk', '40px Silk', '800 40px Inter', '600 40px Fredoka'].forEach(f => document.fonts.load(f));
IMG_READY.then(() => document.fonts.ready).then(() => Promise.all(['80px Titan', '80px "Lilita One"', '40px VT', '40px Arch', '40px Gochi', '700 40px Silk', '800 40px Inter', '600 40px Fredoka'].map(f => document.fonts.load(f)))).then(() => {
  MT = mediumThumbs();
  const q = new URLSearchParams(location.search);
  if (q.get('t')) window.render(+q.get('t'));
  window.READY = true;
});
