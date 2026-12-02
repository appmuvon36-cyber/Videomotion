// Raka, the hero. One skeleton, redrawn per medium.
// Silhouette marks that survive every medium: orange HEAD CAMERA on a headband, teal X-HARNESS with a CHEST CAMERA, a hair tuft.
import { TAU, hash } from '/core/lib.js';

// pose: { armL:[shoulder, elbow], armR:[...], legL, legR, lean, look, mouth:'smile'|'o'|'grin'|'sad', eyes:'open'|'closed'|'wide' }
// angles measured from straight down, positive = toward the character's outside
export function geom(x, y, s, pose = {}) {
  const P = (px, py) => [x + px * s, y + py * s];
  const lean = pose.lean || 0, bob = pose.bob || 0;
  const hip = [0, -2.2 - bob], sh = [lean * .6, -4.2 - bob], head = [lean, -5.5 - bob];
  const limb = (o, a, len1, len2, side) => {
    const [a1, a2] = a; const e = [o[0] + side * Math.sin(a1) * len1, o[1] + Math.cos(a1) * len1];
    const h = [e[0] + side * Math.sin(a1 + a2) * len2, e[1] + Math.cos(a1 + a2) * len2]; return [o, e, h];
  };
  const shL = [sh[0] - .95, sh[1] + .15], shR = [sh[0] + .95, sh[1] + .15];
  const armL = limb(shL, pose.armL || [.25, -.15], 1.15, 1.05, -1), armR = limb(shR, pose.armR || [.25, -.15], 1.15, 1.05, 1);
  const hipL = [hip[0] - .45, hip[1]], hipR = [hip[0] + .45, hip[1]];
  const legL = limb(hipL, pose.legL || [.06, 0], 1.1, 1.1, -1), legR = limb(hipR, pose.legR || [.06, 0], 1.1, 1.1, 1);
  const map = a => a.map(p => P(p[0], p[1]));
  return {
    s, head: P(...head), headR: s, hip: P(...hip), sh: P(...sh),
    torso: map([[shL[0], shL[1] - .1], [shR[0], shR[1] - .1], [hipR[0] + .1, hip[1] + .1], [hipL[0] - .1, hip[1] + .1]]),
    armL: map(armL), armR: map(armR), legL: map(legL), legR: map(legR),
    headcam: P(head[0] + (pose.look || 0) * .3, head[1] - .78), chestcam: P(sh[0] - .05, sh[1] + .85),
    strapA: map([shL, [hipR[0] - .1, hip[1] - .2]]), strapB: map([shR, [hipL[0] + .1, hip[1] - .2]]),
    eyeL: P(head[0] - .38 + (pose.look || 0) * .25, head[1] + .1), eyeR: P(head[0] + .38 + (pose.look || 0) * .25, head[1] + .1),
    mouth: P(head[0] + (pose.look || 0) * .2, head[1] + .5), pose,
    tuft: map([[head[0] - .3, head[1] - .9], [head[0] - .05, head[1] - 1.55], [head[0] + .15, head[1] - 1.0], [head[0] + .55, head[1] - 1.35], [head[0] + .5, head[1] - .8]]),
  };
}

// generic vector renderer. st: {ol, lw, skin, shirt, pants, hair, cam, harness, shoe, jit(seed)->offset, fill:true, eyes}
export function drawHero(g, G, st) {
  const j = st.jit || (() => [0, 0]);
  const pt = (p, k) => { const o = j(k); return [p[0] + o[0], p[1] + o[1]]; };
  const s = G.s, lw = st.lw ?? s * .14;
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  const poly = (pts, fill, k = 0, close = true, w = lw) => {
    g.beginPath(); pts.forEach((p, i) => { const q = pt(p, k + i); i ? g.lineTo(...q) : g.moveTo(...q); }); if (close) g.closePath();
    if (fill && st.fill !== false) { g.fillStyle = fill; g.fill(); }
    if (st.ol) { g.lineWidth = w; g.strokeStyle = st.ol; g.stroke(); }
  };
  const limb = (L, col, w, k) => {
    g.beginPath(); L.forEach((p, i) => { const q = pt(p, k + i); i ? g.lineTo(...q) : g.moveTo(...q); });
    if (st.ol) { g.lineWidth = w + lw * 2; g.strokeStyle = st.ol; g.stroke(); }
    if (st.fill !== false) { g.lineWidth = w; g.strokeStyle = col; g.stroke(); }
  };
  const disc = (c, r, col, k) => { const q = pt(c, k); g.beginPath(); g.arc(q[0], q[1], r, 0, TAU); if (col && st.fill !== false) { g.fillStyle = col; g.fill(); } if (st.ol) { g.lineWidth = lw; g.strokeStyle = st.ol; g.stroke(); } };
  // legs + shoes
  limb(G.legL, st.pants, s * .48, 10); limb(G.legR, st.pants, s * .48, 13);
  disc(G.legL[2], s * .32, st.shoe, 16); disc(G.legR[2], s * .32, st.shoe, 17);
  // back arm
  limb(G.armL, st.skin, s * .36, 20);
  // torso
  poly(G.torso, st.shirt, 30);
  // harness X
  if (st.harness && !st.noChest) { for (const L of [G.strapA, G.strapB]) { g.beginPath(); g.moveTo(...pt(L[0], 40)); g.lineTo(...pt(L[1], 41)); g.lineWidth = s * .22; g.strokeStyle = st.harness; g.stroke(); } }
  // chest camera
  if (!st.noChest) { const c = pt(G.chestcam, 45), w = s * .9, h = s * .7; g.beginPath(); g.rect(c[0] - w / 2, c[1] - h / 2, w, h); g.fillStyle = st.chestFill || st.harness || '#222'; g.fill(); if (st.ol) { g.lineWidth = lw; g.strokeStyle = st.ol; g.stroke(); }
    g.beginPath(); g.arc(c[0], c[1], s * .2, 0, TAU); g.fillStyle = st.lens || '#102326'; g.fill(); }
  // front arm
  limb(G.armR, st.skin, s * .36, 24);
  disc(G.armL[2], s * .22, st.skin, 27); disc(G.armR[2], s * .22, st.skin, 28);
  // head
  disc(G.head, s, st.skin, 50);
  poly(G.tuft, st.hair, 55);
  { const c = pt(G.head, 50); g.beginPath(); g.arc(c[0], c[1], s, Math.PI * 1.05, Math.PI * 1.95); g.lineWidth = s * .42; g.strokeStyle = st.hair; if (st.fill !== false) g.stroke(); }
  // headband
  { const c = pt(G.head, 60); g.beginPath(); g.arc(c[0], c[1] + s * .1, s * 1.0, Math.PI * 1.12, Math.PI * 1.88); g.lineWidth = s * .2; g.strokeStyle = st.band || '#333'; g.stroke(); }
  // head camera (the accent)
  if (!st.noHeadcam) { const c = pt(G.headcam, 62), w = s * .82, h = s * .56; g.beginPath(); g.rect(c[0] - w / 2, c[1] - h / 2, w, h); g.fillStyle = st.cam; g.fill(); if (st.ol) { g.lineWidth = lw; g.strokeStyle = st.ol; g.stroke(); }
    g.beginPath(); g.arc(c[0], c[1], s * .17, 0, TAU); g.fillStyle = st.lens || '#102326'; g.fill(); }
  // face
  if (st.face !== false) {
    const ec = st.eyes || '#102326', e = G.pose.eyes || 'open';
    for (const p of [G.eyeL, G.eyeR]) { const q = pt(p, 70); g.beginPath(); if (e === 'closed') { g.moveTo(q[0] - s * .15, q[1]); g.quadraticCurveTo(q[0], q[1] + s * .12, q[0] + s * .15, q[1]); g.lineWidth = s * .08; g.strokeStyle = ec; g.stroke(); } else { g.arc(q[0], q[1], s * (e === 'wide' ? .17 : .12), 0, TAU); g.fillStyle = ec; g.fill(); } }
    const m = pt(G.mouth, 75), mo = G.pose.mouth || 'smile'; g.beginPath();
    if (mo === 'o') { g.arc(m[0], m[1], s * .14, 0, TAU); g.fillStyle = ec; g.fill(); }
    else if (mo === 'sad') { g.arc(m[0], m[1] + s * .2, s * .25, 1.2 * Math.PI, 1.8 * Math.PI); g.lineWidth = s * .08; g.strokeStyle = ec; g.stroke(); }
    else { g.arc(m[0], m[1] - s * .08, s * (mo === 'grin' ? .3 : .22), .15 * Math.PI, .85 * Math.PI); if (mo === 'grin') { g.fillStyle = ec; g.fill(); } else { g.lineWidth = s * .08; g.strokeStyle = ec; g.stroke(); } }
  }
  g.restore();
}

// a boiling jitter (line boil at a given fps)
export const boil = (amp, t, fps = 12, seed = 1) => k => { const f = Math.floor(t * fps); return [(hash(k * 13.1 + f * 7.7 + seed) - .5) * amp, (hash(k * 31.7 + f * 3.3 + seed) - .5) * amp]; };

// home-style palette for Raka
export const RAKA = { skin: '#f2c49b', shirt: '#ffffff', pants: '#22355e', hair: '#2a1a12', cam: '#FC840E', harness: '#04B8B4', shoe: '#FDBA27', band: '#1b2b2e', ol: '#0c1416' };
