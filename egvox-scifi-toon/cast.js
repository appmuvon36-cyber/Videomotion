// cast.js — DARA (deadpan human Video Contributor, head + chest cameras) and BOLT (panicking house robot),
// plus the three non-verbal creatures. Local coords: origin at the feet, y down. face=1 looks right, -1 left.
// eye()/mouth()/hand() adapted from the Lemo-Opuscar scifi-toon demo (MIT).
import { clamp, lerp, hash, TAU } from '/core/lib.js';
import { INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, noodle, quad, dot, text } from './toon.js';

export const PAL = {
  white: '#ffffff', mouthIn: '#4a1a2a', tongue: '#e8637a',
  // Dara
  skin: '#b97a55', skinS: '#94603f', hair: '#2a1c2e', hood: '#f08a24', hoodS: '#c76a12', pants: '#2c3a63', pantsS: '#1f2a4a',
  shoe: '#f4f1ea', shoeS: '#cfc8bb', strap: '#14a3a3', strapS: '#0d7c7c', cam: '#2a2a33', camS: '#17171d', lensRing: '#ffd23a', lens: '#9fd8ff',
  // Bolt
  bolt: '#aaa7cc', boltS: '#8380ad', frame: '#77739f', screen: '#1d2838', screenS: '#141c28', antBall: '#ff5a4a', metal: '#c9ccd6', metalS: '#9aa0ad',
};

// ———— face parts ————
export function eye(cx, cy, rx, ry, { lid = 0, look = [0, 0], pupil = 4.5, skin = PAL.skin, closed = false, lw = 6, jitter = 0, lower = 0 } = {}) {
  if (closed) { stroke(arc(cx, cy + ry * .15, rx * .8, ry * .45, Math.PI * .1, Math.PI * .9, 14), lw); return; }
  shape(ell(cx, cy, rx, ry, 36), {
    fill: PAL.white, lw, shade: () => {
      dot(cx + look[0] * rx * .55 + jitter, cy + look[1] * ry * .5, pupil);
      if (lid > 0) { const yl = cy - ry + lid * 2 * ry; fillOnly([[cx - rx * 1.3, cy - ry * 1.4], [cx + rx * 1.3, cy - ry * 1.4], [cx + rx * 1.3, yl], [cx - rx * 1.3, yl + ry * .08]], skin, { boil: .5 }); stroke([[cx - rx * 1.2, yl + ry * .08], [cx + rx * 1.2, yl]], lw); }
      if (lower > 0) { const yb = cy + ry - lower * 2 * ry; fillOnly([[cx - rx * 1.3, yb], [cx + rx * 1.3, yb], [cx + rx * 1.3, cy + ry * 1.4], [cx - rx * 1.3, cy + ry * 1.4]], skin, { boil: .5 }); stroke([[cx - rx * 1.2, yb], [cx + rx * 1.2, yb]], lw * .8); }
    }
  });
}
export function mouth(cx, cy, mw, { o = 0, w = 1, sm = 0, skew = 0, lw = 6, teeth = true, tongue = true } = {}) {
  const hw = mw * w / 2, k = mw * .22, lc = [cx - hw, cy - sm * k + skew * k], rc = [cx + hw, cy - sm * k - skew * k];
  if (o < .07) { stroke(quad(lc, [cx, cy + sm * k * 1.2], rc, 12), lw); return; }
  const h = o * mw * .62;
  const P = [...quad(lc, [cx, cy - h * .25 + sm * k * .4], rc, 12), ...quad(rc, [cx, cy + h + sm * k * .6], lc, 14)];
  shape(P, { fill: PAL.mouthIn, lw, shade: () => {
    if (teeth && o > .22) fillOnly(rect(cx - hw * 1.2, cy - h, hw * 2.4, h * .32 + 6), PAL.white, { boil: .3 });
    if (tongue) fillOnly(ell(cx + hw * .15, cy + h * .95, hw * .6, h * .45, 20), PAL.tongue, { boil: .3 });
  } });
}
export function hand(x, y, ang, r = 21, col = PAL.skin, { fist = false, lw = 6 } = {}) {
  push(); translate(x, y); rotate(ang);
  const pts = fist ? spline([[-r * .6, -r * .8], [r * .7, -r * .9], [r * 1.1, -r * .1], [r * .8, r * .8], [-r * .5, r * .9], [-r * .9, 0]])
    : spline([[-r * .5, -r * .85], [r * .5, -r * 1.05], [r * 1.35, -r * .75], [r * 1.05, -r * .3], [r * 1.5, -r * .1], [r * 1.1, r * .3], [r * 1.35, r * .7], [r * .6, r * .95], [-r * .6, r * .8], [-r * .95, 0]]);
  shape(pts, { fill: col, lw }); pop();
}
const shadeRect = (x, y, w, h, col) => () => fillOnly(rect(x, y, w, h), col, { boil: .3 });
export const sweat = (x, y, s = 1) => shape(spline([[x, y - 16 * s], [x + 9 * s, y + 4 * s], [x, y + 12 * s], [x - 9 * s, y + 4 * s]]), { fill: '#bfe9ff', lw: 5 });

// ———— props ————
export function camBox(x, y, s = 1, { strap = false } = {}) {     // small action camera (head or chest)
  push(); translate(x, y); scale(s);
  shape(rr(-34, -24, 68, 48, 9), { fill: PAL.cam, shade: shadeRect(10, -26, 30, 52, PAL.camS) });
  shape(ell(-2, 0, 17, 17, 22), { fill: PAL.lensRing, lw: 5 });
  shape(ell(-2, 0, 9, 9, 16), { fill: PAL.lens, lw: 4 });
  dot(22, -14, 4, '#ff4a3a');
  pop();
}
export function towel(pts, col = '#e95f76', stripe = '#ffffff') {   // a soft towel through control points
  shape(spline(pts), { fill: col, shade: () => { const c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]); fillOnly(rect(c[0] - 400, c[1] - 6, 800, 14), stripe, { boil: .4 }); } });
}

// ———— DARA ————
// pose: { face, look:[x,y], lid, o (mouth open), w, sm, brow, armL:[x,y], armR:[x,y] (hand targets, local), hold, bob, lean, rig (0..1 head-cam on), chest (0..1 chest-cam on), cereal }
export function dara(x, y, s, P = {}) {
  const face = P.face ?? 1, bob = P.bob || 0;
  push(); translate(x, y); scale(s * face, s);
  if (P.lean) rotate(P.lean * face);
  translate(0, -bob);
  // legs
  shape(noodle([-34, -250], [-44, -10], -6, 46, 40), { fill: PAL.pants });
  shape(noodle([34, -250], [44, -10], 6, 46, 40), { fill: PAL.pants });
  for (const sx of [-1, 1]) shape(rr(sx * 44 - 34 + (sx > 0 ? 10 : -10), -30, 68, 34, 14), { fill: PAL.shoe, shade: shadeRect(sx * 44 - 40, -12, 90, 20, PAL.shoeS) });
  // back arm
  const aL = P.armL || [-110, -150], aR = P.armR || [110, -150];
  shape(noodle([-70, -420], aL, 18, 40, 34), { fill: PAL.hoodS });
  hand(aL[0], aL[1], -1.2, 20, PAL.skin);
  // torso (hoodie)
  shape(spline([[-82, -470], [82, -470], [100, -330], [92, -230], [-92, -230], [-100, -330]]), { fill: PAL.hood, shade: shadeRect(30, -480, 90, 260, PAL.hoodS) });
  stroke([[-70, -250], [70, -250]], 5);
  // hood behind neck
  shape(spline([[-62, -480], [0, -505], [62, -480], [40, -458], [-40, -458]]), { fill: PAL.hoodS, lw: 6 });
  // chest harness X + camera
  if ((P.chest ?? 1) > 0) {
    const k = P.chest ?? 1;
    stroke([[-78, -462], [lerp(-78, 72, k), lerp(-462, -250, k)]], 18, { line: PAL.strap });
    stroke([[78, -462], [lerp(78, -72, k), lerp(-462, -250, k)]], 18, { line: PAL.strap });
    if (k >= 1) camBox(0, -362, 1.05);
  }
  // front arm
  shape(noodle([72, -420], aR, -18, 40, 34), { fill: PAL.hood });
  hand(aR[0], aR[1], P.handRa ?? .4, 20, PAL.skin, { fist: !!P.fist });
  if (P.cereal) { // bowl in front hand
    push(); translate(aR[0] + 10, aR[1] - 18);
    shape([...arc(0, 0, 54, 40, 0, Math.PI, 18)], { fill: '#7fb3e8' });
    shape(ell(0, 0, 54, 12, 22), { fill: '#f7e3b0', shade: () => { for (let i = 0; i < 7; i++) dot(-36 + i * 12, -2 + (i % 2) * 4, 5, '#d98a3a'); } });
    pop();
  }
  // neck + head
  shape(rr(-22, -520, 44, 50, 12), { fill: PAL.skinS, lw: 6 });
  push(); translate(0, -600); rotate((P.tilt || 0));
  // bun + head camera
  shape(ell(-6, -118, 52, 46, 30), { fill: PAL.hair });
  shape(spline([[-82, -30], [-70, -92], [0, -116], [70, -92], [84, -24], [60, -50], [0, -70], [-60, -50]]), { fill: PAL.hair, lw: 6 });
  shape(ell(0, 0, 80, 92, 40), { fill: PAL.skin, shade: () => fillOnly(ell(44, 18, 50, 80, 30), PAL.skinS, { boil: .4 }) });
  // hairline cap over the head
  shape(spline([[-84, -6], [-74, -70], [0, -100], [74, -70], [84, -8], [58, -46], [6, -62], [-48, -46]]), { fill: PAL.hair });
  // headband + head camera (orange accent on her silhouette is the hoodie; the camera is black with a yellow ring)
  if ((P.rig ?? 1) > 0) {
    stroke(arc(0, -10, 84, 60, Math.PI * 1.05, Math.PI * 1.95, 20), 14, { line: PAL.strap });
    const k = P.rig ?? 1; camBox(18, -92 - (1 - k) * 260, 1.0);
  }
  // ear
  shape(ell(-70, 10, 14, 20, 16), { fill: PAL.skin });
  // eyes (touching, 3/4 view), heavy lids = deadpan
  const look = P.look || [.3, 0], lid = P.lid ?? .42;
  eye(4, -6, 30, 34, { lid, look, skin: PAL.skin, jitter: P.jitter || 0 });
  eye(58, -6, 26, 32, { lid, look, skin: PAL.skin, jitter: P.jitter || 0 });
  // eye bags
  stroke(arc(4, 30, 22, 8, .2, Math.PI - .2, 10), 4); stroke(arc(58, 28, 18, 7, .2, Math.PI - .2, 10), 4);
  // brows
  const br = P.brow || 0;
  stroke([[-22, -48 - br * 8], [26, -50 - br * 12]], 7); stroke([[38, -50 - br * 12], [80, -46 - br * 8]], 7);
  // nose + mouth
  stroke(spline([[36, 10], [48, 34], [34, 40]], false), 5);
  mouth(34, 60, 46, { o: P.o || 0, w: P.w ?? 1, sm: P.sm ?? -.1, skew: P.skew ?? .15, lw: 6 });
  pop();
  pop();
}

// ———— BOLT ————
// pose: { face, look, o, sm, shock (eyes wide), glitch (0..1), armL, armR (local hand targets), bob, squash, towelFace, camHead, blink }
export function bolt(x, y, s, P = {}, t = 0) {
  const face = P.face ?? 1, sq = P.squash || 0;
  push(); translate(x, y); scale(s * face * (1 + sq * .5), s * (1 - sq));
  translate(0, -(P.bob || 0));
  // treads
  shape(rr(-120, -46, 240, 46, 20), { fill: '#4b4766', shade: shadeRect(-130, -20, 260, 30, '#36324d') });
  for (let i = 0; i < 6; i++) dot(-95 + i * 38, -23, 7, '#8f8ab0');
  // back arm + whisk hand
  const aL = P.armL || [-170, -170], aR = P.armR || [170, -170];
  stroke(quad([-110, -250], [-160, -260], aL, 14), 16, { line: INK });
  stroke(quad([-110, -250], [-160, -260], aL, 14), 8, { line: PAL.metal, boil: 0 });
  push(); translate(aL[0], aL[1]); rotate(P.whiskA ?? -.6);
  for (let i = -1; i <= 1; i++) stroke(spline([[0, 0], [i * 18, -30], [i * 10, -62], [0, -70]], false), 4);
  shape(rr(-8, -4, 16, 26, 5), { fill: PAL.metalS, lw: 5 });
  pop();
  // body barrel
  shape(rr(-130, -300, 260, 262, 46), { fill: PAL.bolt, shade: shadeRect(50, -310, 100, 290, PAL.boltS) });
  shape(rr(-70, -230, 140, 110, 16), { fill: '#d9d7ee', lw: 6 });
  for (let i = 0; i < 3; i++) dot(-36 + i * 36, -175, 11, ['#ff5a4a', '#ffd23a', '#4fc3a1'][i]);
  text('B-0LT', 0, -138, { font: '600 22px Fredoka', fill: INK });
  // neck
  shape(rr(-26, -322, 52, 30, 8), { fill: PAL.frame, lw: 6 });
  // head = screen
  push(); translate(0, -410); rotate(P.tilt || 0);
  stroke(spline([[30, -92], [40, -140], [28, -170]], false), 6);
  shape(ell(28, -178, 15, 15, 18), { fill: PAL.antBall, lw: 5 });
  shape(rr(-140, -98, 280, 196, 40), { fill: PAL.frame, shade: shadeRect(70, -100, 80, 200, '#5f5b87') });
  const g0 = P.glitch || 0;
  shape(rr(-116, -76, 232, 152, 26), { fill: PAL.screen, lw: 6, shade: () => {
    if (g0 > 0) for (let i = 0; i < 6; i++) { const yy = -70 + i * 26, off = (hash(i * 7 + Math.floor(t * 12)) - .5) * 60 * g0; fillOnly(rect(-120 + off, yy, 240, 9), ['#ff5a4a', '#4fc3a1', '#ffd23a'][i % 3], { boil: 0, alpha: .55 }); }
  } });
  if (P.towelFace) {          // the towel wrapped over his screen
    towel([[-160, -90], [0, -120], [160, -80], [150, 40], [60, 90], [-60, 70], [-150, 40]]);
    stroke(spline([[-100, -20], [0, 10], [110, -30]], false), 5);
  } else if (P.camHead) {     // the camera strapped on his own head (selfie gag)
    stroke(arc(0, 0, 150, 60, Math.PI * 1.1, Math.PI * 1.9, 18), 12, { line: PAL.strap });
  }
  if (!P.towelFace) {
    const shock = P.shock || 0, look = P.look || [.2, 0], ex = shock ? 40 : 34, ey = shock ? 46 : 40;
    if (P.blink) { stroke([[-80, -6], [-20, -6]], 7, { line: '#ffffff' }); stroke([[20, -6], [80, -6]], 7, { line: '#ffffff' }); }
    else { eye(-48, -8, ex, ey, { look, pupil: shock ? 3.5 : 5, skin: PAL.screen, jitter: P.jitter || 0, lid: P.lid || 0 }); eye(48, -8, ex, ey, { look, pupil: shock ? 3.5 : 5, skin: PAL.screen, jitter: P.jitter || 0, lid: P.lid || 0 }); }
    // screen mouth (white line / open shape)
    const o = P.o || 0, sm = P.sm ?? .3;
    if (o < .08) stroke(quad([-34, 48 - sm * 8], [0, 48 + sm * 14], [34, 48 - sm * 8], 10), 6, { line: '#ffffff' });
    else shape([...quad([-30 - o * 8, 44], [0, 40], [30 + o * 8, 44], 8), ...quad([30 + o * 8, 44], [0, 44 + o * 34], [-30 - o * 8, 44], 10)], { fill: '#ffffff', lw: 5 });
    if (P.camHead) camBox(0, -86, .9);
  }
  pop();
  // front arm + spatula hand
  stroke(quad([110, -250], [170, -270], aR, 14), 16, { line: INK });
  stroke(quad([110, -250], [170, -270], aR, 14), 8, { line: PAL.metal, boil: 0 });
  push(); translate(aR[0], aR[1]); rotate(P.spatA ?? .5);
  shape(rr(-6, -10, 12, 40, 5), { fill: PAL.metalS, lw: 5 });
  shape(rr(-26, -66, 52, 58, 10), { fill: PAL.metal, lw: 6, shade: shadeRect(-28, -40, 60, 10, PAL.metalS) });
  pop();
  pop();
}

// ———— creatures (non-verbal) ————
export function vacuumBot(x, y, s, t, chew = 0) {   // factory: keeps eating towels
  push(); translate(x, y); scale(s);
  shape(ell(0, -30, 70, 30, 30), { fill: '#f2b33d', shade: () => fillOnly(rect(-80, -26, 160, 30), '#c98a1e', { boil: .3 }) });
  eye(-14, -46, 14, 16, { look: [.5, 0], skin: '#f2b33d', pupil: 3.5, lw: 5 }); eye(14, -46, 13, 15, { look: [.5, 0], skin: '#f2b33d', pupil: 3.5, lw: 5 });
  const o = .3 + .3 * Math.abs(Math.sin(t * 9)) * chew;
  shape([...arc(40, -24, 22, 14 * o + 4, -Math.PI / 2, Math.PI / 2, 10)], { fill: '#4a1a2a', lw: 5 });
  if (chew) towel([[50, -30], [110, -40], [130, -10], [70, -6]], '#e95f76');
  pop();
}
export function labelSlug(x, y, s, t) {               // swamp: sticks tags on everything
  push(); translate(x, y); scale(s);
  const sq = Math.sin(t * 5) * .06;
  shape(spline([[-80, 0], [-60, -50 - sq * 200], [10, -70], [70, -40], [90, 0]]), { fill: '#ff8fb1', shade: () => fillOnly(rect(-90, -20, 190, 30), '#e46a91', { boil: .3 }) });
  stroke(spline([[40, -60], [56, -110], [48, -128]], false), 5); stroke(spline([[60, -52], [86, -98], [84, -118]], false), 5);
  eye(48, -132, 13, 13, { look: [.4, .2], skin: '#ff8fb1', pupil: 3.5, lw: 5 }); eye(84, -122, 12, 12, { look: [.4, .2], skin: '#ff8fb1', pupil: 3.5, lw: 5 });
  shape(rr(-50, -66, 54, 26, 5), { fill: '#fff6c2', lw: 5 }); text('TAG', -23, -53, { font: '600 16px Fredoka', fill: INK });
  pop();
}
export function qaCat(x, y, s, t, P = {}) {           // QA: stern cat-blob inspector with a monocle and a paw stamp
  push(); translate(x, y); scale(s);
  shape(spline([[-90, 0], [-100, -90], [-70, -160], [-60, -210], [-30, -170], [30, -170], [60, -210], [70, -160], [100, -90], [90, 0]]), { fill: '#7f93a8', shade: () => fillOnly(ell(50, -80, 60, 100, 24), '#62768c', { boil: .3 }) });
  eye(-30, -110, 22, 24, { lid: .5, look: [.2, .1], skin: '#7f93a8', pupil: 4 });
  eye(30, -110, 22, 24, { lid: .2, look: [.2, .1], skin: '#7f93a8', pupil: 4 });
  shape(ell(30, -110, 30, 30, 26), { fill: null, lw: 6 }); stroke(spline([[56, -96], [70, -40], [64, -10]], false), 3);
  stroke(quad([-14, -76], [0, -68], [14, -76], 8), 5);
  for (const sx of [-1, 1]) { stroke([[sx * 30, -84], [sx * 80, -92]], 3); stroke([[sx * 30, -78], [sx * 80, -74]], 3); }
  const st = P.stamp || 0;   // paw stamp lift/slam
  push(); translate(90, -60 - st * 60);
  shape(rr(-30, -20, 60, 40, 10), { fill: '#7f93a8', lw: 6 }); shape(rr(-34, 18, 68, 18, 6), { fill: '#c43d3d', lw: 5 });
  pop();
  pop();
}
