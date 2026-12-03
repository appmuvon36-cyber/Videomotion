// EgvoX cast, drawn with the Mid-century Cartoon engine (rig adapted from the library demo's presenter, MIT).
// One geometric rig, several costumes: Ada (presenter + Contributor with head & chest cameras), the Annotator,
// the QA Specialist, the Vendor. Plus the robot apprentice, a 1950s TV monitor and the wearable cameras.
// Limited animation: bodies are held drawings; only arms, hands, eyes, mouth and props move.
import { PAL, shape, ink, ellipse, spline, xform, move, rrect, rect, TAU, clamp, lerp, reg, path, text, star } from './toon.js';

export const EG = { teal: '#2E8F8A', tealD: '#1F6A66', tealL: '#8CC9C3', orange: '#E4703F', orangeD: '#B8502B', navy: '#3B4766', navyD: '#2A3350' };

export const COSTUME = {
  ada:   { top: PAL.mustard, topD: PAL.mustardD, belt: EG.orange, band: EG.orange, pants: EG.navy, pantsD: EG.navyD, hair: '#2E1F1B', hairStyle: 'bob', skin: '#E9B98F' },
  annot: { top: '#C9784F', topD: '#9E5534', belt: PAL.mustard, band: null, pants: '#5B4A3E', pantsD: '#40342B', hair: '#5A3A28', hairStyle: 'short', skin: '#C98E64', glasses: true },
  qa:    { top: PAL.plum, topD: '#4E3350', belt: PAL.mustard, band: null, pants: '#2F2A3A', pantsD: '#211D29', hair: '#1E1A1A', hairStyle: 'bun', skin: '#F2C7A0' },
  vendor:{ top: PAL.blueD, topD: '#41597A', belt: '#2B2420', band: null, pants: '#34405A', pantsD: '#262F43', hair: '#6B6560', hairStyle: 'short', skin: '#F0C29A', tie: EG.orange },
};

const UA = 100, FA = 92;
export function armJoints(pose, which) {
  const view = pose.view || 'q';
  const sh = view === 'front' ? [which === 'F' ? 46 : -46, -384] : (which === 'F' ? [40, -384] : [-36, -386]);
  const rest = view === 'front' ? (which === 'F' ? { a1: 1.36, a2: 1.5 } : { a1: 1.78, a2: 1.64 }) : (which === 'F' ? { a1: 1.3, a2: 1.52 } : { a1: 1.86, a2: 1.7 });
  const arm = pose[which === 'F' ? 'armF' : 'armB'] || rest;
  const el = [sh[0] + Math.cos(arm.a1) * UA, sh[1] + Math.sin(arm.a1) * UA];
  const ha = [el[0] + Math.cos(arm.a2) * FA, el[1] + Math.sin(arm.a2) * FA];
  return { sh, el, ha, a2: arm.a2 };
}
export function toScreen(pose, p) { const s = pose.s ?? 1, d = pose.dir ?? 1; return [pose.x + p[0] * s * d, pose.y + p[1] * s]; }
// two-bone IK: arm angles that put the hand at local target (x,y); bend ±1
export function reach(pose, which, tx, ty, bend = 1) {
  const J = armJoints({ ...pose, armF: { a1: 0, a2: 0 }, armB: { a1: 0, a2: 0 } }, which), sx = J.sh[0], sy = J.sh[1];
  let dx = tx - sx, dy = ty - sy; let d = Math.hypot(dx, dy); const maxd = UA + FA - 1; if (d > maxd) { dx *= maxd / d; dy *= maxd / d; d = maxd; }
  const base = Math.atan2(dy, dx), c = clamp((UA * UA + d * d - FA * FA) / (2 * UA * d), -1, 1), a = Math.acos(c);
  const a1 = base - bend * a, ex = sx + Math.cos(a1) * UA, ey = sy + Math.sin(a1) * UA;
  return { a1, a2: Math.atan2(sy + dy - ey, sx + dx - ex) };
}

export function drawHand(ctx, x, y, a, kind = 'open', side = 1, k = 1, skin = PAL.skin) {
  const parts = [], seps = [];
  const E = (cx, cy, rx, ry, rot = 0) => parts.push(ellipse(cx, cy, rx, ry, 18, 0, TAU, rot));
  E(12, 0, 15, 13.5);
  if (kind === 'open') { [-0.62, 0, 0.62].forEach(r => E(12 + Math.cos(r) * 25, Math.sin(r) * 25, 12, 5, r)); E(4, -15 * side, 10, 5, -1.35 * side); }
  else if (kind === 'flat') { [-10, 0, 10].forEach((dy, i) => E(34 + (i === 1 ? 3 : 0), dy, 13, 4.8)); E(10, -15 * side, 9, 5, -0.9 * side); seps.push([[24, -5], [40, -5]], [[24, 5], [40, 5]]); }
  else if (kind === 'point') { E(38, -5 * side, 19, 4.8); E(25, 5 * side, 7, 6); E(20, 11 * side, 6, 5.5); E(8, -14 * side, 8.5, 5, -1.0 * side); }
  else { E(26, -8, 6.5, 6.5); E(28, 1, 6.5, 6.5); E(25, 10, 6, 6); E(12, -14 * side, 9, 5.5, -0.4 * side); seps.push([[22, -3.5], [30, -3.5]], [[22, 5.5], [29, 5.5]]); }
  const P = parts.map(p => xform(p, x, y, a, k));
  ctx.save(); ctx.strokeStyle = PAL.ink; ctx.lineWidth = 6 * k; ctx.lineJoin = 'round';
  for (const p of P) { path(ctx, p); ctx.stroke(); }
  const o = reg(77, 0.6); ctx.fillStyle = skin;
  for (const p of P) { path(ctx, move(p, o[0] * 0.5, o[1] * 0.5)); ctx.fill(); }
  ctx.lineWidth = 2.4 * k; ctx.lineCap = 'round';
  for (const s2 of seps) { const q = xform(s2, x, y, a, k); ctx.beginPath(); ctx.moveTo(...q[0]); ctx.lineTo(...q[1]); ctx.stroke(); }
  ctx.restore();
}

function sleeve(ctx, J, seed, c) {
  const P = spline([J.sh, [(J.sh[0] + J.el[0]) / 2, (J.sh[1] + J.el[1]) / 2], J.el, [(J.el[0] + J.ha[0]) / 2, (J.el[1] + J.ha[1]) / 2], J.ha], false, 6);
  ink(ctx, P, 26, { seed, taper: false, wob: 0.08 });
  const o = reg(seed, 1);
  ink(ctx, move(P, o[0] * 0.6, o[1] * 0.6), 17, { seed: seed + 1, taper: false, wob: 0.05, color: c.top });
  const a = J.a2, cx = J.ha[0] - Math.cos(a) * 8, cy = J.ha[1] - Math.sin(a) * 8;
  ink(ctx, [[cx + Math.cos(a + 1.57) * 12, cy + Math.sin(a + 1.57) * 12], [cx - Math.cos(a + 1.57) * 12, cy - Math.sin(a + 1.57) * 12]], 3, { seed: seed + 2, taper: false, color: c.topD });
}
function drawArm(ctx, pose, which, seed, c) {
  const J = armJoints(pose, which);
  const prop = pose.prop && (pose.prop.hand || 'F') === which ? pose.prop : null;
  if (prop && prop.behind) drawProp(ctx, prop, J);
  sleeve(ctx, J, seed, c);
  drawHand(ctx, J.ha[0], J.ha[1], J.a2, pose[which === 'F' ? 'handF' : 'handB'] || 'open', which === 'F' ? -1 : 1, 1, c.skin);
  if (prop && !prop.behind) drawProp(ctx, prop, J);
  return J;
}

// ---------------------------------------------------------------- the wearable camera (EgvoX teal)
export function camBox(ctx, x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s); ctx.rotate(o.rot || 0);
  shape(ctx, rrect(-34, -24, 68, 48, 10), { fill: EG.teal, line: 3.6, seed: 400, grain: 0.25, shade: [{ pts: [[10, -30], [40, -30], [40, 30], [14, 30]], color: EG.tealD, alpha: 0.6 }] });
  shape(ctx, ellipse(14, 0, 16, 16, 24), { fill: PAL.ink, line: 0, seed: 401, grain: 0, off: [0, 0] });
  shape(ctx, ellipse(14, 0, 9, 9, 18), { fill: EG.tealL, line: 0, seed: 402, grain: 0, off: [0, 0] });
  shape(ctx, ellipse(10, -4, 3, 3, 8), { fill: PAL.white, line: 0, grain: 0, off: [0, 0] });
  if (o.rec) shape(ctx, ellipse(-20, -12, 5, 5, 10), { fill: o.recOn ? EG.orange : PAL.inkSoft, line: 1.6, seed: 403, grain: 0 });
  ctx.restore();
}
// where the cameras sit, in the rig's local units (feet at 0,0)
export const CAM_HEAD = { q: [44, -548], front: [0, -560], side: [44, -548] };
export const CAM_CHEST = { q: [14, -350], front: [0, -350], side: [30, -350] };
export function camPoint(pose, which) { const v = pose.view || 'q'; return toScreen(pose, (which === 'head' ? CAM_HEAD : CAM_CHEST)[v === 'back' ? 'front' : v]); }

export function drawPerson(ctx, pose, t = 0) {
  const c = { ...COSTUME[pose.who || 'ada'], ...(pose.c || {}) };
  const view = pose.view || 'q', face = pose.face || 'neutral';
  ctx.save(); ctx.translate(pose.x, pose.y); ctx.scale((pose.s ?? 1) * (pose.dir ?? 1), pose.s ?? 1);
  if (pose.shadow !== false) { ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = PAL.ink; ctx.beginPath(); ctx.ellipse(6, 2, 86, 10, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  const front = view === 'front' || view === 'back';
  if (view !== 'back') drawArm(ctx, pose, 'B', 70, c);
  if (!pose.seated) {
    const legs = front ? [[[-44, -286], [-2, -286], [-8, -26], [-34, -26]], [[2, -286], [44, -286], [34, -26], [8, -26]]]
      : [[[-40, -286], [4, -286], [-4, -26], [-30, -26]], [[-2, -286], [44, -286], [34, -26], [10, -26]]];
    legs.forEach((L, i) => {
      const ax = (L[2][0] + L[3][0]) / 2;
      shape(ctx, rect(ax - 7, -30, 14, 18), { fill: c.skin, line: 0, seed: 40 + i, grain: 0 });
      shape(ctx, L, { fill: c.pants, line: 3.8, seed: 42 + i, grain: 0.3, breaks: 0.15, shade: i === 1 && !front ? [{ pts: [[26, -290], [60, -290], [60, 0], [22, 0]], color: c.pantsD, alpha: 0.7 }] : null });
      const fx = ax, sh = front ? ellipse(fx, -7, 17, 8, 16) : spline([[fx - 16, -12], [fx + 6, -15], [fx + 28, -6], [fx + 24, 0], [fx - 16, 0]], true, 4);
      shape(ctx, sh, { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 });
    });
  } else {
    // seated: thighs forward, shins down (chair drawn by the scene)
    shape(ctx, [[-44, -300], [40, -300], [120, -286], [120, -244], [-44, -244]], { fill: c.pants, line: 3.8, seed: 44, grain: 0.3 });
    shape(ctx, [[84, -250], [122, -250], [118, -26], [92, -26]], { fill: c.pantsD, line: 3.8, seed: 45, grain: 0.3 });
    shape(ctx, spline([[88, -14], [112, -16], [140, -6], [136, 0], [88, 0]], true, 4), { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 });
  }
  const torso = spline([[-52, -380], [-40, -398], [40, -398], [52, -380], [44, -310], [46, -282], [-44, -282], [-46, -310]], true, 6);
  shape(ctx, torso, { fill: c.top, line: 4.2, seed: 50, grain: 0.35, breaks: 0.2, shade: front ? null : [{ pts: [[22, -400], [70, -400], [70, -270], [26, -270]], color: c.topD, alpha: 0.5 }] });
  shape(ctx, rrect(-45, -298, 91, 14, 5), { fill: c.belt, line: 2.8, seed: 51, grain: 0.2, breaks: 0.3 });
  if (c.tie) { shape(ctx, [[-6, -398], [6, -398], [10, -330], [0, -316], [-10, -330]], { fill: c.tie, line: 2.6, seed: 54, grain: 0.2 }); ink(ctx, [[-30, -398], [0, -372], [30, -398]], 3, { seed: 55, taper: false }); }
  else { shape(ctx, rrect(-20, -424, 42, 30, 10), { fill: c.top, line: 3.4, seed: 52, grain: 0.3, breaks: 0.2 }); for (let i = 0; i < 3; i++) ink(ctx, [[-16, -418 + i * 9], [18, -418 + i * 9]], 2, { seed: 53 + i, color: c.topD, taper: false }); }
  // chest harness + chest camera
  const cc = pose.chestcam ?? 0;
  if (cc > 0 && view !== 'back') {
    ctx.save(); ctx.globalAlpha *= clamp(cc * 2);
    const st = (a, b, sd) => ink(ctx, [a, b], 9, { seed: sd, taper: false, wob: 0.05, color: PAL.ink });
    if (front) { st([-38, -396], [30, -300], 410); st([38, -396], [-30, -300], 411); } else { st([-30, -398], [40, -300], 410); st([30, -398], [-34, -300], 411); }
    const p = (front ? CAM_CHEST.front : CAM_CHEST.q);
    camBox(ctx, p[0], p[1] - (1 - clamp(cc)) * 60, 0.9, { rec: true, recOn: pose.rec });
    ctx.restore();
  }
  drawHead(ctx, pose, view, face, c);
  if (view === 'back') drawArm(ctx, pose, 'B', 70, c);
  drawArm(ctx, pose, 'F', 60, c);
  ctx.restore();
}

function hairOf(c, front) {
  if (c.hairStyle === 'short') return front
    ? spline([[-58, -500], [-50, -548], [0, -570], [52, -548], [60, -500], [44, -520], [0, -532], [-44, -520]], true, 6)
    : spline([[-6, -560], [-48, -548], [-64, -510], [-62, -470], [-50, -470], [-44, -508], [-10, -526], [30, -528], [52, -520], [44, -548]], true, 6);
  return front
    ? spline([[-64, -524], [0, -566], [64, -524], [70, -454], [92, -432], [70, -426], [0, -440], [-70, -426], [-92, -432], [-70, -454]], true, 6)
    : spline([[-8, -566], [-54, -546], [-74, -500], [-72, -452], [-90, -432], [-74, -424], [-50, -440], [-36, -490], [-8, -514], [28, -516], [54, -512], [60, -530], [34, -560]], true, 6);
}
function drawHead(ctx, pose, view, face, c) {
  const blink = pose.blink ?? 0, look = pose.look || [0, 0], hc = pose.headcam ?? 0;
  const front = view === 'front' || view === 'back';
  if (c.hairStyle === 'bun') shape(ctx, ellipse(front ? 0 : -30, -572, 30, 26, 24), { fill: c.hair, line: 0, seed: 59, grain: 0.3 });
  const headband = (pts) => { if (c.band) ink(ctx, pts, 10, { color: c.band, seed: 63, taper: false }); if (hc > 0) ink(ctx, pts, 11, { color: PAL.ink, seed: 64, taper: false, alpha: clamp(hc * 2) }); };
  if (front) {
    shape(ctx, hairOf(c, true), { fill: c.hair, line: 0, seed: 60, grain: 0.3 });
    if (view === 'back') { headband(spline([[-60, -528], [-20, -560], [26, -560], [62, -528]], false, 6)); return; }
    shape(ctx, ellipse(0, -478, 54, 64, 36), { fill: c.skin, line: 4, seed: 61, grain: 0.15, breaks: 0.25 });
    if (c.hairStyle !== 'short') shape(ctx, spline([[-58, -500], [-44, -548], [16, -560], [60, -508], [30, -518], [-6, -510], [-32, -518]], true, 6), { fill: c.hair, line: 0, seed: 62, grain: 0.3 });
    else shape(ctx, spline([[-56, -506], [-40, -550], [20, -560], [56, -510], [20, -526], [-20, -524]], true, 6), { fill: c.hair, line: 0, seed: 62, grain: 0.3 });
    headband(spline([[-58, -516], [-20, -552], [26, -552], [60, -516]], false, 6));
    [-21, 21].forEach((x, i) => eye(ctx, x + look[0], -484 + look[1], face, blink, i));
    if (c.glasses) [-21, 21].forEach((x, i) => ink(ctx, ellipse(x, -484, 17, 15, 20), 3.4, { closed: true, seed: 120 + i }));
    ink(ctx, spline([[2, -482], [-7, -458], [5, -455]], false, 4), 3.4, { seed: 64 });
    mouth(ctx, 0, -436, face); cheeks(ctx, [[-34, -458], [34, -458]]);
  } else {
    shape(ctx, hairOf(c, false), { fill: c.hair, line: 0, seed: 65, grain: 0.3 });
    const side = view === 'side';
    const chain = side ? [[48, -490], [46, -512], [30, -540], [-8, -552], [-46, -536], [-60, -496], [-56, -454], [-36, -424], [-4, -410], [24, -412], [40, -424], [44, -442], [50, -458]]
      : [[52, -488], [50, -512], [34, -538], [-6, -552], [-44, -536], [-60, -496], [-56, -454], [-38, -424], [-8, -410], [22, -412], [38, -424], [44, -442], [52, -458]];
    const head = [...spline(chain, false, 6), side ? [94, -470] : [88, -470]];
    shape(ctx, head, { fill: c.skin, line: 4, seed: 66, grain: 0.15, breaks: 0.12 });
    if (c.hairStyle === 'short') shape(ctx, spline([[-50, -520], [-14, -560], [36, -552], [54, -526], [30, -522], [-10, -520]], true, 6), { fill: c.hair, line: 0, seed: 68, grain: 0.3 });
    else shape(ctx, spline([[-44, -522], [-12, -562], [40, -552], [58, -522], [40, -514], [8, -512], [-20, -506]], true, 6), { fill: c.hair, line: 0, seed: 68, grain: 0.3 });
    headband(spline([[-54, -512], [-24, -552], [22, -560], [52, -536]], false, 6));
    const E = side ? [[30, -492]] : [[6, -490], [38, -493]];
    E.forEach(([x, y], i) => eye(ctx, x + look[0], y + look[1], face, blink, i, i === 1 ? 0.78 : 1));
    if (c.glasses) E.forEach(([x, y], i) => ink(ctx, ellipse(x, y, 15 * (i === 1 ? 0.78 : 1), 14, 20), 3.2, { closed: true, seed: 120 + i }));
    mouth(ctx, side ? 32 : 28, -432, face); cheeks(ctx, side ? [[2, -458]] : [[-14, -458]]);
  }
  if (hc > 0) { const p = front ? CAM_HEAD.front : CAM_HEAD.q; camBox(ctx, p[0], p[1] - (1 - clamp(hc)) * 70, 0.82, { rec: true, recOn: pose.rec }); }
}
function eye(ctx, x, y, face, blink, i, sx = 1) {
  if (face === 'happy' || blink > 0.5 || (face === 'wink' && i === 0)) {
    const up = face === 'happy' || face === 'wink';
    ink(ctx, up ? [[x - 8 * sx, y + 3], [x, y - 5], [x + 8 * sx, y + 3]] : [[x - 8 * sx, y], [x + 8 * sx, y]], 4, { seed: 80 + i, taper: false });
  } else {
    const r = face === 'wow' ? 8.5 : 6.8;
    shape(ctx, ellipse(x, y, r * 0.8 * sx, r * 1.3, 14), { fill: PAL.ink, line: 0, grain: 0, off: [0, 0] });
    shape(ctx, ellipse(x + 1.5, y - 3.5, 2.2, 2.6, 8), { fill: PAL.white, line: 0, grain: 0, off: [0, 0] });
  }
  const by = face === 'wow' ? y - 25 : face === 'focus' ? y - 14 : y - 19, tilt = face === 'focus' ? (i ? -3 : 3) : 0;
  ink(ctx, [[x - 9 * sx, by + tilt], [x + 9 * sx, by - tilt - 2]], 3.4, { seed: 90 + i, taper: true });
}
function mouth(ctx, x, y, face) {
  if (face === 'happy' || face === 'talk') shape(ctx, spline([[x - 16, y - 6], [x + 12, y - 8], [x + 4, y + (face === 'talk' ? 7 : 11)], [x - 10, y + (face === 'talk' ? 6 : 9)]], true, 6), { fill: PAL.coralD, line: 3.2, seed: 95, grain: 0, breaks: 0 });
  else if (face === 'wow') shape(ctx, ellipse(x - 2, y + 2, 7, 10, 16), { fill: PAL.coralD, line: 3.2, seed: 96, grain: 0, breaks: 0 });
  else if (face === 'focus') { ink(ctx, [[x - 12, y], [x + 8, y - 2]], 3.4, { seed: 97 }); }
  else if (face === 'wink') ink(ctx, spline([[x - 16, y - 4], [x - 3, y + 6], [x + 11, y - 6]], false, 5), 3.6, { seed: 99 });
  else ink(ctx, spline([[x - 12, y - 2], [x - 1, y + 4], [x + 9, y - 3]], false, 5), 3.4, { seed: 100 });
}
function cheeks(ctx, pts) { pts.forEach(([x, y], i) => shape(ctx, ellipse(x, y, 11, 7.5, 14), { fill: PAL.pink, line: 0, grain: 0, seed: 101 + i, alpha: 0.85 })); }

// props in hand (J = arm joints, local units)
function drawProp(ctx, prop, J) {
  const [hx, hy] = J.ha;
  ctx.save(); ctx.translate(hx + (prop.dx ?? 0), hy + (prop.dy ?? 0)); ctx.rotate(prop.rot ?? 0);
  if (prop.kind === 'pan') {
    ink(ctx, [[0, 0], [70, 6]], 14, { seed: 140, taper: false });
    shape(ctx, ellipse(130, 10, 66, 22, 30), { fill: '#3A3532', line: 4, seed: 141, grain: 0.2 });
    shape(ctx, ellipse(130, 6, 52, 14, 30), { fill: '#5A524C', line: 0, seed: 142, grain: 0.2 });
    if (prop.egg) { shape(ctx, ellipse(128, 4, 24, 9, 20), { fill: PAL.white, line: 2.5, seed: 143 }); shape(ctx, ellipse(130, 3, 8, 5, 12), { fill: PAL.mustard, line: 0, seed: 144 }); }
  } else if (prop.kind === 'towel') {
    shape(ctx, [[-10, -10], [90, -14], [96, 40], [-4, 44]], { fill: PAL.blueL, line: 3.6, seed: 145, grain: 0.3 });
    for (let i = 0; i < 3; i++) ink(ctx, [[4, 26 + i * 6], [90, 22 + i * 6]], 2.2, { seed: 146 + i, color: PAL.blueD, taper: false });
  } else if (prop.kind === 'screwdriver') {
    shape(ctx, rrect(-8, -12, 50, 24, 10), { fill: EG.orange, line: 3.4, seed: 150 });
    shape(ctx, rect(42, -4, 60, 8), { fill: PAL.chrome, line: 2.6, seed: 151 });
  } else if (prop.kind === 'clipboard') {
    shape(ctx, rrect(-10, -90, 110, 140, 8), { fill: PAL.kraft, line: 3.6, seed: 152 });
    shape(ctx, rect(2, -76, 86, 114), { fill: PAL.white, line: 2.4, seed: 153 });
    for (let i = 0; i < 4; i++) ink(ctx, [[14, -56 + i * 24], [76, -56 + i * 24]], 2.6, { seed: 154 + i, taper: false, color: PAL.inkSoft });
    shape(ctx, rrect(28, -98, 44, 16, 4), { fill: PAL.chrome, line: 2.6, seed: 158 });
  } else if (prop.kind === 'folder') {
    shape(ctx, [[-10, -70], [40, -70], [52, -58], [120, -58], [120, 50], [-10, 50]], { fill: PAL.mustard, line: 3.6, seed: 160, grain: 0.3 });
    text(ctx, 'SPEC', 55, 6, { font: '28px Slab', fill: PAL.ink, align: 'center' });
  } else if (prop.kind === 'stamp') {
    shape(ctx, rrect(-14, -50, 28, 50, 8), { fill: PAL.brown, line: 3.2, seed: 162 });
    shape(ctx, rrect(-34, 0, 68, 22, 4), { fill: PAL.ink, line: 0, seed: 163, off: [0, 0] });
  } else if (prop.kind === 'marker') {
    shape(ctx, rrect(0, -8, 64, 16, 6), { fill: EG.orange, line: 3, seed: 165 });
    shape(ctx, [[64, -6], [80, 0], [64, 6]], { fill: PAL.ink, line: 0, seed: 166, off: [0, 0] });
  } else if (prop.kind === 'phone') {
    shape(ctx, rrect(-26, -46, 52, 92, 10), { fill: PAL.ink, line: 0, seed: 130, grain: 0.1, off: [0, 0] });
    shape(ctx, rrect(-20, -38, 40, 70, 5), { fill: PAL.white, line: 0, seed: 131, grain: 0, off: [0, 0] });
    shape(ctx, ellipse(0, -8, 11, 11, 16), { fill: EG.teal, line: 2, seed: 132, grain: 0 });
  }
  ctx.restore();
}

// ---------------------------------------------------------------- the robot apprentice
// o: { s, armF:{a1,a2}, armB:{a1,a2}, grip 0..1, face:'neutral'|'happy'|'wow', blink, look:[dx,dy], tilt, prop:{kind, hand} }
export function drawRobot(ctx, x, y, o = {}) {
  const s = o.s ?? 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s);
  ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = PAL.ink; ctx.beginPath(); ctx.ellipse(4, 2, 92, 11, 0, 0, TAU); ctx.fill(); ctx.restore();
  const body = '#EFE4CC', bodyD = '#D2C2A0', trim = PAL.chromeD;
  // legs: two short pistons on round feet
  [-38, 38].forEach((lx, i) => { shape(ctx, rect(lx - 12, -120, 24, 100), { fill: PAL.chrome, line: 3.6, seed: 500 + i }); shape(ctx, ellipse(lx, -12, 34, 14, 20), { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 }); });
  const arm = (which, sd) => {
    const sh = which === 'F' ? [74, -280] : [-74, -280], A = o[which === 'F' ? 'armF' : 'armB'] || { a1: which === 'F' ? 1.2 : 1.94, a2: which === 'F' ? 1.4 : 1.74 };
    const el = [sh[0] + Math.cos(A.a1) * 84, sh[1] + Math.sin(A.a1) * 84], ha = [el[0] + Math.cos(A.a2) * 80, el[1] + Math.sin(A.a2) * 80];
    ink(ctx, [sh, el, ha], 16, { seed: sd, taper: false, wob: 0.05 }); ink(ctx, [sh, el, ha], 9, { seed: sd + 1, taper: false, wob: 0.03, color: PAL.chrome });
    shape(ctx, ellipse(el[0], el[1], 12, 12, 14), { fill: EG.orange, line: 3, seed: sd + 2, grain: 0 });
    const g = (o.grip ?? 0.3) * 0.6, a = A.a2;
    for (const sg of [-1, 1]) { const b = a + sg * (0.5 - g); ink(ctx, [ha, [ha[0] + Math.cos(b) * 34, ha[1] + Math.sin(b) * 34], [ha[0] + Math.cos(b) * 34 + Math.cos(a) * 14, ha[1] + Math.sin(b) * 34 + Math.sin(a) * 14]], 7, { seed: sd + 3 + sg, taper: false }); }
    const prop = o.prop && (o.prop.hand || 'F') === which ? o.prop : null;
    if (prop) drawProp(ctx, prop, { ha, a2: a });
  };
  arm('B', 520);
  // body: rounded box with a dial panel
  shape(ctx, rrect(-80, -300, 160, 190, 26), { fill: body, line: 4.4, seed: 510, grain: 0.3, shade: [{ pts: [[36, -310], [90, -310], [90, -100], [44, -100]], color: bodyD, alpha: 0.8 }] });
  shape(ctx, rrect(-48, -262, 96, 64, 10), { fill: EG.tealL, line: 3.2, seed: 511, grain: 0.2 });
  [-24, 0, 24].forEach((dx, i) => shape(ctx, ellipse(dx, -230, 8, 8, 12), { fill: [EG.orange, PAL.mustard, EG.teal][i], line: 2.4, seed: 512 + i, grain: 0 }));
  ink(ctx, [[-40, -160], [40, -160]], 3, { seed: 516, taper: false, color: trim });
  ink(ctx, [[-40, -144], [40, -144]], 3, { seed: 517, taper: false, color: trim });
  // neck + head (a dome with two lens eyes), antenna with a ball
  ctx.save(); ctx.translate(0, -300); ctx.rotate(o.tilt || 0);
  shape(ctx, rect(-14, -26, 28, 28), { fill: PAL.chrome, line: 3.2, seed: 518 });
  shape(ctx, rrect(-70, -142, 140, 120, 40), { fill: body, line: 4.4, seed: 519, grain: 0.3, shade: [{ pts: [[30, -150], [80, -150], [80, -10], [40, -10]], color: bodyD, alpha: 0.8 }] });
  ink(ctx, [[0, -142], [0, -184]], 5, { seed: 520, taper: false });
  shape(ctx, ellipse(0, -192, 13, 13, 16), { fill: EG.orange, line: 3, seed: 521, grain: 0 });
  const look = o.look || [0, 0], face = o.face || 'neutral', bl = o.blink ?? 0;
  [-30, 30].forEach((ex, i) => {
    shape(ctx, ellipse(ex, -88, 24, 24, 24), { fill: PAL.white, line: 3.8, seed: 522 + i, grain: 0.1 });
    if (bl > 0.5 || face === 'happy') ink(ctx, face === 'happy' ? [[ex - 12, -84], [ex, -96], [ex + 12, -84]] : [[ex - 13, -88], [ex + 13, -88]], 4.5, { seed: 524 + i, taper: false });
    else { shape(ctx, ellipse(ex + look[0], -88 + look[1], face === 'wow' ? 13 : 10, face === 'wow' ? 13 : 10, 16), { fill: PAL.ink, line: 0, grain: 0, off: [0, 0] }); shape(ctx, ellipse(ex + look[0] + 3, -92 + look[1], 3, 3, 8), { fill: PAL.white, line: 0, grain: 0, off: [0, 0] }); }
  });
  if (face === 'wow') shape(ctx, ellipse(0, -48, 10, 8, 14), { fill: PAL.ink, line: 0, grain: 0, off: [0, 0] });
  else ink(ctx, spline([[-16, -50], [0, -42], [16, -50]], false, 4), 4, { seed: 526 });
  ctx.restore();
  arm('F', 530);
  ctx.restore();
}

// ---------------------------------------------------------------- 1950s TV / monitor cabinet; inner(ctx, w, h) draws the screen at native scale
export function drawTV(ctx, x, y, w, h, inner, o = {}) {
  const pad = o.pad ?? 34, legs = o.legs !== false;
  ctx.save(); ctx.translate(x, y);
  if (legs) { [[-w * 0.32, -1], [w * 0.32, 1]].forEach(([lx, d], i) => ink(ctx, [[lx, h / 2 + pad - 6], [lx + d * 28, h / 2 + pad + 70]], 8, { seed: 600 + i, taper: false })); }
  shape(ctx, rrect(-w / 2 - pad, -h / 2 - pad, w + pad * 2, h + pad * 2 + (o.chin ?? 46), 30), { fill: o.cab || PAL.brownL, line: 4.6, seed: 602, grain: 0.35,
    shade: [{ pts: [[w / 2 - 10, -h / 2 - pad - 10], [w / 2 + pad + 10, -h / 2 - pad - 10], [w / 2 + pad + 10, h / 2 + pad + 60], [w / 2 - 10, h / 2 + pad + 60]], color: PAL.brown, alpha: 0.5 }] });
  if ((o.chin ?? 46) > 20) { [-1, 1].forEach((d, i) => { shape(ctx, ellipse(d * (w / 2 - 20), h / 2 + pad + 6, 12, 12, 14), { fill: PAL.mustard, line: 3, seed: 604 + i, grain: 0 }); }); }
  ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 18); ctx.clip();
  ctx.fillStyle = o.screen || PAL.white; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.translate(-w / 2, -h / 2); inner && inner(ctx, w, h);
  ctx.restore();
  ink(ctx, rrect(-w / 2, -h / 2, w, h, 18), 4.4, { closed: true, seed: 606, breaks: 0.1 });
  ctx.restore();
}
