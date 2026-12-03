// Page contract: READY, render(t), DUR, EV, TEXTS. ?portrait=1 → 1080×1920 reframe of the same camera.
import * as UI from './ui.js';
import * as PX from './pix.js';
import * as FM from './film.js';
const Q = new URLSearchParams(location.search), PORTRAIT = Q.get('portrait') === '1', NOSUBS = Q.has('nosubs');
const VW = PORTRAIT ? 1080 : 1920, VH = PORTRAIT ? 1920 : 1080, PZ = PORTRAIT ? .86 : 1;
const stage = document.getElementById('stage'), wW = document.getElementById('wW'), spr = document.getElementById('spr'), hudEl = document.getElementById('hud');
stage.style.width = VW + 'px'; stage.style.height = VH + 'px'; hudEl.style.width = VW + 'px'; hudEl.style.height = VH + 'px';
document.documentElement.style.width = VW + 'px'; document.documentElement.style.height = VH + 'px';
FM.setPortrait(PORTRAIT); FM.build(window.VO_DUR || {});
window.DUR = FM.DUR; window.EV = FM.EV; window.SRT = FM.srt();
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), seg = (t, a, b) => clamp((t - a) / (b - a)), eo = x => 1 - (1 - clamp(x)) ** 3;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

function render(t) {
  const F = FM.frame(t), W = UI.WIN;
  let html = UI.desk();
  const wst = F.winOp < 1 || F.winScale !== 1 ? `opacity:${F.winOp};transform:scale(${F.winScale});transform-origin:960px 560px;` : '';
  html += `<div style="position:absolute;inset:0;${wst}">${UI.win(F.ui)}${F.toast ? toast(F.toast) : ''}</div>`;
  wW.style.transform = 'none'; spr.style.transform = 'none'; wW.innerHTML = html;
  const cache = {};
  const A = (key, fx = .5, fy = 0) => { const el = cache[key] !== undefined ? cache[key] : (cache[key] = wW.querySelector(`[data-a="${key}"]`)); if (!el) return null;
    const r = el.getBoundingClientRect(); return { x: r.left + r.width * fx, y: r.top + r.height * fy, w: r.width, h: r.height }; };
  const [cx, cy, z0] = FM.camAt(t, A), z = PORTRAIT ? Math.max(z0 * 1.2, 1.55) : z0;
  const tf = `translate(${VW / 2}px,${VH / 2}px) scale(${z}) translate(${-cx}px,${-cy}px)`;
  // sprites (world coords)
  let h = '';
  const p = F.actors[0].eval(t, A);
  if (p) { h += PX.sprite(p);
    const s = F.actors[0];
    for (const j of s.jumps) if (t >= j.t1 && t < j.t1 + .4) { const L = s.eval(j.t1 + .001, A); if (L) h += PX.dust(L.x, L.y, seg(t, j.t1, j.t1 + .4), 5); }
    const top = p.y - p.px * 14;
    if (F.zzz) h += PX.ZZZ(p.x + 50, top - 20 - F.zzz * 30, 5, Math.min(1, F.zzz * 3));
  }
  const cu = F.cursor.eval(t, A);
  if (F.drag && cu) h += `<div class="fchip" style="left:${cu.x + 14}px;top:${cu.y + 16}px"><i>MP4</i>kitchen_P07_001.mp4</div>`;
  if (cu) { if (cu.ring > 0) h += `<div class="ring" style="left:${cu.x - 26 * cu.ring - 4}px;top:${cu.y - 26 * cu.ring - 4}px;width:${52 * cu.ring + 8}px;height:${52 * cu.ring + 8}px;opacity:${(1 - cu.ring) * .8};border-width:${3 / z}px"></div>`;
    const s = 1.6 * cu.sc / z; h += `<svg style="position:absolute;left:${cu.x - 2 * s}px;top:${cu.y - 2 * s}px;opacity:${cu.op};filter:drop-shadow(0 ${2 / z}px ${3 / z}px rgba(0,0,0,.3))" width="${22 * s}" height="${30 * s}" viewBox="0 0 22 30"><path d="M2 2 L2 24 L7.5 18.5 L11 27 L15 25.2 L11.6 17 L19 17 Z" fill="#000" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`; }
  spr.innerHTML = h;
  wW.style.transform = tf; spr.style.transform = tf;
  hud(F, t, A, z, cx, cy);
}
function toast(T) {
  return `<div class="toast" data-a="toast" style="left:1380px;top:${210 + T.y}px;opacity:${T.op}"><div class="ti">${UI.ICON.tag}</div><b>New private offer</b><span class="mute">Nordic Robotics Lab · Kitchen activities</span></div>`;
}
function hud(F, t, A, z, cx, cy) {
  const H = F.hud; let h = '';
  const scr = p => ({ x: (p.x - cx) * z + VW / 2, y: (p.y - cy) * z + VH / 2 });
  if (H.spot) { const p = A(H.spot.key, .5, .5); if (p) { const s = scr(p), r = Math.max(p.w, p.h) * z * .7 + 60;
    h += `<div class="spot" style="opacity:${H.spot.op};background:radial-gradient(ellipse ${r * 1.5}px ${r}px at ${s.x}px ${s.y}px, transparent 55%, rgba(8,24,26,.6) 100%)"></div>`; } }
  if (H.chap && !H.wipe) h += `<div class="chap" style="opacity:${H.chap.op}${PORTRAIT ? ';top:60px;left:40px;font-size:24px' : ''}"><b>${H.chap.no}</b>${H.chap.nm}</div>`;
  if (H.cap && !NOSUBS) h += PORTRAIT ? `<div class="cap p" style="opacity:${H.cap.op};top:1560px;transform:translate(-50%,${H.cap.y}px)">${H.cap.text}</div>`
    : `<div class="cap" style="opacity:${H.cap.op};bottom:38px;transform:translate(-50%,${H.cap.y}px)">${H.cap.text}</div>`;
  if (H.wipe) h += wipe(H.wipe, t);
  if (H.fade) h += `<div class="fade" style="opacity:${H.fade}"></div>`;
  if (t < .25) h += `<div class="fade" style="opacity:${1 - t / .25}"></div>`;
  hudEl.innerHTML = h;
}
// chapter wipe: orange pixel blocks sweep across, chapter title, Pix runs through in cream
function wipe(Wp, t) {
  const S = 60, cols = Math.ceil(VW / S), rows = Math.ceil(VH / S), p = Wp.p; let s = '<div class="wipe">';
  const pal = ['#FC840E', '#F07A08', '#FF9530'];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const d = (c / cols) * .55 + ((rows - r) / rows) * .2 + hash(c * 13.1 + r * 7.7) * .12;
    const a = clamp((p / .42 - d) / .18), b = clamp(((p - .55) / .42 - d) / .18), k = a * (1 - b); if (k <= 0) continue; const sz = S * k;
    s += `<b style="left:${c * S + (S - sz) / 2}px;top:${r * S + (S - sz) / 2}px;width:${sz + .5}px;height:${sz + .5}px;background:${pal[Math.floor(hash(c * 3.7 + r * 11.3) * 3)]}"></b>`;
  }
  const lo = clamp(Math.min((p - .3) / .12, (.82 - p) / .1));
  if (lo > 0) { s += `<div class="wlabel" style="opacity:${lo};transform:translateY(calc(-50% + ${(1 - lo) * 16}px))"><div class="no">${Wp.no}</div><div class="nm">${Wp.nm}</div></div>`;
    s += PX.sprite({ x: VW * (.2 + p * .6), y: VH / 2 + 190, px: 7, legs: Math.floor(t * 12) % 2 ? 'walkA' : 'walkB', op: lo, shadow: 0 }).replace(/#FC840E/g, '#FFF4E6').replace(/#C9620A/g, '#F3DCC8'); }
  return s + '</div>';
}
window.render = render;
window.TEXTS = t => { const q = FM.SUBS.find(x => t >= x.t0 && t < x.t1); return q ? [{ id: 'cap', text: q.text, x0: 0, y0: PORTRAIT ? 1500 : 980, x1: VW, y1: PORTRAIT ? 1760 : 1060, pass: true }] : []; };
await Promise.all(['400 16px Inter', '500 16px Inter', '600 16px Inter', '700 16px Inter', '14px Mono'].map(f => document.fonts.load(f)));
await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => i.onload = i.onerror = r)));
const pre = new Image(); pre.src = 'assets/logo.png'; await new Promise(r => { pre.onload = pre.onerror = r; });
render(+(Q.get('t') || 0));
window.READY = true;
