// EgvoX pictograms: one geometry family (round-capped bars, discs, capsules, rounded rects), ≤ 2 tones each.
// All draw under the current transform. (x, y) = centre unless stated, s = size unit.
(function () {
  const G = window.G, { disc, seg, ring, poly, rrect, clamp, lerp, E } = G;

  // action camera: rounded body + lens ring. s = body width
  G.cam = (ctx, x, y, s, body, lens) => {
    rrect(ctx, x - s / 2, y - s * 0.34, s, s * 0.68, s * 0.14, body);
    disc(ctx, x - s * 0.08, y, s * 0.24, lens); disc(ctx, x - s * 0.08, y, s * 0.12, body);
    disc(ctx, x + s * 0.32, y - s * 0.2, s * 0.06, lens);
  };

  // faceless figure, origin at the hip, h = body height. pose: {armL:[a1,a2], armR, legL, legR, lean} angles from straight down.
  // o.headcam / o.chestcam (0..1 draw-on), far = far-limb colour, col = body colour, acc = camera colour
  G.figure = (ctx, x, y, h, pose, col, far, acc, o = {}) => {
    const u = h / 10, w = u * 1.25;
    const L = (o0, a, l1, l2, side) => { const [a1, a2] = a; const e = [o0[0] + side * Math.sin(a1) * l1, o0[1] + Math.cos(a1) * l1]; return [o0, e, [e[0] + side * Math.sin(a1 + a2) * l2, e[1] + Math.cos(a1 + a2) * l2]]; };
    const lean = pose.lean || 0;
    const hip = [x, y], sh = [x + lean * u * 3, y - u * 3.6], head = [sh[0] + lean * u, sh[1] - u * 1.9];
    const limb = (P, c) => { seg(ctx, P[0], P[1], w, c); seg(ctx, P[1], P[2], w, c); };
    // far limbs
    limb(L([hip[0] - u * .2, hip[1]], pose.legL || [.08, 0], u * 2.5, u * 2.5, -1), far);
    limb(L([sh[0] - u * .2, sh[1] + u * .3], pose.armL || [.25, -.2], u * 1.9, u * 1.8, -1), far);
    // torso
    seg(ctx, [hip[0], hip[1] - u * .2], [sh[0], sh[1] + u * .2], u * 2.0, col);
    // near limbs
    limb(L([hip[0] + u * .2, hip[1]], pose.legR || [.08, 0], u * 2.5, u * 2.5, 1), col);
    // chest camera on an X harness
    if (o.chestcam > 0) {
      const k = clamp(o.chestcam), c = [lerp(sh[0], hip[0], .32), lerp(sh[1], hip[1], .32)];
      seg(ctx, [sh[0] - u * .8, sh[1]], [lerp(sh[0] - u * .8, hip[0] + u * .8, k), lerp(sh[1], hip[1] - u * .6, k)], u * .32, acc);
      seg(ctx, [sh[0] + u * .8, sh[1]], [lerp(sh[0] + u * .8, hip[0] - u * .8, k), lerp(sh[1], hip[1] - u * .6, k)], u * .32, acc);
      if (k >= 1) G.cam(ctx, c[0], c[1], u * 1.5, acc, col === G.CREAM ? G.INK : G.CREAM);
    }
    limb(L([sh[0] + u * .2, sh[1] + u * .3], pose.armR || [.25, -.2], u * 1.9, u * 1.8, 1), col);
    disc(ctx, head[0], head[1], u * 1.15, col);
    // head camera on a band
    if (o.headcam > 0) {
      const k = E.oExp(clamp(o.headcam)), cy = head[1] - u * 1.15 - u * .45 - (1 - k) * u * 6;
      seg(ctx, [head[0] - u * 1.15, head[1] - u * .25], [head[0] + u * 1.15, head[1] - u * .25], u * .3, acc);
      G.cam(ctx, head[0], cy, u * 1.5, acc, col === G.CREAM ? G.INK : G.CREAM);
    }
    return { head, sh, hip, u };
  };

  // robot arm on a base, folding a towel. f = fold 0..1
  G.robotArm = (ctx, x, y, s, f, col, acc) => {
    rrect(ctx, x - s * .9, y - s * .25, s * 1.8, s * .25, s * .1, col);
    const a = -0.5 - Math.sin(f * Math.PI) * .4;
    const j1 = [x - s * .3, y - s * .25], j2 = [j1[0] + Math.sin(a) * -s * 1.1, j1[1] - Math.cos(a) * s * 1.1], j3 = [j2[0] + s * 1.1, j2[1] + s * .2 + Math.sin(f * Math.PI) * s * .3];
    seg(ctx, j1, j2, s * .28, col); seg(ctx, j2, j3, s * .24, col); disc(ctx, j1[0], j1[1], s * .22, col); disc(ctx, j2[0], j2[1], s * .2, col);
    seg(ctx, j3, [j3[0] + s * .25, j3[1] + s * .25], s * .12, col); seg(ctx, j3, [j3[0] - s * .05, j3[1] + s * .32], s * .12, col);
    // towel: half then quarter
    const tw = s * lerp(1.4, .7, clamp(f * 2)), th = s * lerp(.5, .25, clamp(f * 2 - 1));
    rrect(ctx, x + s * .25, y - s * .25 - th, tw, th, s * .06, acc);
    return j3;
  };

  // two POV hands rising from the bottom of a frame. (x, y) = midpoint between wrists
  G.hands = (ctx, x, y, s, col, t = 0) => {
    for (const sd of [-1, 1]) {
      const bx = x + sd * s * .9, by = y + Math.sin(t * 6 + sd) * s * .06;
      seg(ctx, [bx + sd * s * .3, by + s * 1.2], [bx, by], s * .5, col);
      disc(ctx, bx, by - s * .1, s * .36, col);
      for (let i = 0; i < 4; i++) seg(ctx, [bx - sd * s * .1 + sd * (i - 1.5) * s * .18, by - s * .3], [bx - sd * s * .14 + sd * (i - 1.5) * s * .2, by - s * .62 + Math.abs(i - 1.5) * s * .06], s * .13, col);
    }
  };

  // activity objects
  G.pan = (ctx, x, y, s, col, acc) => { disc(ctx, x, y, s * .6, col); disc(ctx, x, y, s * .44, acc); seg(ctx, [x + s * .55, y], [x + s * 1.4, y - s * .1], s * .16, col); disc(ctx, x - s * .1, y - s * .05, s * .14, col); };
  G.broom = (ctx, x, y, s, col, acc) => { seg(ctx, [x + s * .5, y - s * 1.2], [x - s * .1, y + s * .3], s * .12, col); poly(ctx, [[x - s * .35, y + s * .2], [x + s * .15, y + s * .4], [x - s * .05, y + s * .9], [x - s * .75, y + s * .6]], acc); };
  G.wrench = (ctx, x, y, s, col) => { seg(ctx, [x - s * .7, y + s * .7], [x + s * .35, y - s * .35], s * .24, col); disc(ctx, x + s * .5, y - s * .5, s * .38, col); ctx.save(); ctx.globalCompositeOperation = 'destination-out'; poly(ctx, [[x + s * .5, y - s * .5], [x + s * .95, y - s * .55], [x + s * .9, y - s * .95]], '#000'); ctx.restore(); };
  G.wheel = (ctx, x, y, s, col) => { ring(ctx, x, y, s * .8, s * .14, col); disc(ctx, x, y, s * .14, col); for (let i = 0; i < 6; i++) seg(ctx, [x, y], [x + Math.cos(i) * s * .75, y + Math.sin(i) * s * .75], s * .05, col); };
  G.box = (ctx, x, y, s, col, acc) => { rrect(ctx, x - s * .55, y - s * .45, s * 1.1, s * .9, s * .08, col); seg(ctx, [x - s * .15, y - s * .45], [x - s * .15, y - s * .05], s * .12, acc); seg(ctx, [x + s * .15, y - s * .45], [x + s * .15, y - s * .05], s * .12, acc); };

  // annotation: a bounding box drawn as four corners. p = draw-on 0..1
  G.bbox = (ctx, x, y, w, h, col, lw, p = 1) => {
    const k = Math.min(w, h) * .32 * clamp(p * 1.4);
    for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { seg(ctx, [cx, cy], [cx + dx * k, cy], lw, col); seg(ctx, [cx, cy], [cx, cy + dy * k], lw, col); }
  };
  G.check = (ctx, x, y, s, col, p = 1) => { const a = [x - s * .45, y], b = [x - s * .1, y + s * .35], c = [x + s * .5, y - s * .35]; const q = clamp(p); if (q < .4) seg(ctx, a, [lerp(a[0], b[0], q / .4), lerp(a[1], b[1], q / .4)], s * .2, col); else { seg(ctx, a, b, s * .2, col); seg(ctx, b, [lerp(b[0], c[0], (q - .4) / .6), lerp(b[1], c[1], (q - .4) / .6)], s * .2, col); } };
  G.shield = (ctx, x, y, s, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * .8, y - s * .7); ctx.quadraticCurveTo(x + s * .8, y + s * .5, x, y + s); ctx.quadraticCurveTo(x - s * .8, y + s * .5, x - s * .8, y - s * .7); ctx.closePath(); ctx.fill(); };
  G.cat = (ctx, x, y, s, col) => { disc(ctx, x, y, s * .5, col); poly(ctx, [[x - s * .45, y - s * .2], [x - s * .4, y - s * .8], [x - s * .05, y - s * .45]], col); poly(ctx, [[x + s * .45, y - s * .2], [x + s * .4, y - s * .8], [x + s * .05, y - s * .45]], col); };
  G.envelope = (ctx, x, y, s, col, acc) => { rrect(ctx, x - s, y - s * .65, s * 2, s * 1.3, s * .12, col); ctx.strokeStyle = acc; ctx.lineWidth = s * .12; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - s * .8, y - s * .45); ctx.lineTo(x, y + s * .15); ctx.lineTo(x + s * .8, y - s * .45); ctx.stroke(); };
  G.vault = (ctx, x, y, s, col, acc, spin = 0) => { rrect(ctx, x - s, y - s, s * 2, s * 2, s * .22, col); ring(ctx, x, y, s * .6, s * .12, acc); for (let i = 0; i < 3; i++) { const a = spin + i * 2.094; seg(ctx, [x, y], [x + Math.cos(a) * s * .55, y + Math.sin(a) * s * .55], s * .1, acc); } disc(ctx, x, y, s * .16, acc); };
  G.lock = (ctx, x, y, s, col) => { ctx.strokeStyle = col; ctx.lineWidth = s * .18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y - s * .25, s * .38, Math.PI, 0); ctx.stroke(); rrect(ctx, x - s * .55, y - s * .25, s * 1.1, s * .85, s * .12, col); };
  G.cloudUp = (ctx, x, y, s, col, acc) => { G.cloud(ctx, x, y, s, col); G.lock(ctx, x + s * .05, y - s * .38, s * .36, acc); };
  G.tag = (ctx, x, y, s, col) => { poly(ctx, [[x - s, y - s * .45], [x + s * .5, y - s * .45], [x + s, y], [x + s * .5, y + s * .45], [x - s, y + s * .45]], col); };
  G.store = (ctx, x, y, s, col, acc) => {        // storefront: half-disc awning (the pattern's half disc) + door
    rrect(ctx, x - s, y - s * .2, s * 2, s * 1.2, s * .06, col);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? acc : col; ctx.beginPath(); ctx.arc(x - s * .75 + i * s * .5, y - s * .2, s * .25, 0, Math.PI); ctx.fill(); }
    rrect(ctx, x - s * .25, y + s * .35, s * .5, s * .65, s * .05, acc);
  };
  G.coinClock = (ctx, x, y, s, col, acc, t = 0) => {
    disc(ctx, x, y, s, col); ring(ctx, x, y, s * .8, s * .08, acc);
    seg(ctx, [x, y], [x + Math.sin(t * 2) * s * .55, y - Math.cos(t * 2) * s * .55], s * .12, acc);
    seg(ctx, [x, y], [x + Math.sin(t * .17) * s * .38, y - Math.cos(t * .17) * s * .38], s * .14, acc);
    disc(ctx, x, y, s * .1, acc);
  };
  G.playTile = (ctx, x, y, s, col, acc) => { rrect(ctx, x - s, y - s * .62, s * 2, s * 1.24, s * .16, col); poly(ctx, [[x - s * .25, y - s * .35], [x + s * .4, y], [x - s * .25, y + s * .35]], acc); };
})();
