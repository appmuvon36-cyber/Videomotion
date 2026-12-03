// EGVOX · PICTOGRAM MOTION — 1080×1920, 120 BPM. Shot list built from the 9 VO blocks (real lengths from vo.js when present).
(function () {
  const G = window.G, { W, H, PAL, E, clamp, lerp, inv, mix, rgba, CELL } = G, F = G.F;
  const BPM = 120, B = 60 / BPM;
  const VO_DUR = window.VO_DUR || {};

  // ───────── VO script (captions come from it) ─────────
  const CUT = window.CUT || null;
  const VO = {
    V01: 'Robots are learning to cook, clean and sort boxes. And they learn from you.',
    V02: 'Robot makers need real human data, and the data labeling industry is growing around thirty percent a year.',
    V03: 'It starts with egocentric video. A camera on your head, a camera on your chest. First person, hands in frame.',
    V04: 'Cooking. Cleaning. Repairs. Warehouse work. Your everyday activities become training data.',
    V05: 'Then Data Annotators label it: the hands, the objects, and every action on the timeline.',
    V06: 'QA Specialists check every clip independently: against the spec, and for consent.',
    V07: 'EgvoX is the marketplace that connects it all. Vendors post projects. Contributors, annotators and QA specialists list their skills. Private offers, funds reserved, private uploads. No public price wars.',
    V08: 'Record to the project spec, and get paid for every accepted hour of footage.',
    V09: 'Join EgvoX today. Visit www.egvox.com, and follow us at @egvox.robotics.',
  };
  if (CUT) Object.assign(VO, CUT.VO);
  const voLen = (id) => VO_DUR[id] ?? (VO[id].split(/\s+/).length / 2.5 + 0.3);

  // ───────── blocks → shots on the beat grid ─────────
  // [kind, weight] (weight 0 = fixed 2 beats)
  const BLOCKS = CUT ? CUT.BLOCKS : [
    ['V01', [['arm', 4], ['fromyou', 3]]],
    ['V02', [['count', 1]]],
    ['V03', [['chap2', 0], ['headcam', 1], ['chestcam', 1], ['pov', 1.2]]],
    ['V04', [['run0', 0], ['run1', 0], ['run2', 0], ['run3', 0], ['everyday', 1]]],
    ['V05', [['chap3', 0], ['annot', 1]]],
    ['V06', [['chap4', 0], ['qa', 1]]],
    ['V07', [['chap5', 3], ['catalogs', 4], ['offer', 4]]],
    ['V08', [['paid', 1]]],
    ['V09', [['join', 1]]],
  ];
  const LEAD = CUT ? CUT.LEAD : 0.25, TAIL = CUT ? CUT.TAIL : 0.45, ENDTAIL = CUT ? CUT.ENDTAIL : 3.0, U = CUT ? B / 2 : B;   // U = snap unit
  const SHOTS = [], CUES = [], VOEV = [];
  let t = 0;
  for (const [id, list] of BLOCKS) {
    const k = B / U, fixed = list.filter((s) => !s[1]).length * 2 * k;
    const minBeats = fixed + list.filter((s) => s[1]).length * 3 * k;
    const tail = id === BLOCKS[BLOCKS.length - 1][0] ? ENDTAIL : TAIL;
    const nb = Math.max(minBeats, Math.ceil((LEAD + voLen(id) + tail) / U - 1e-6));
    const flex = nb - fixed, wsum = list.reduce((a, s) => a + s[1], 0);
    let given = 0; const flexShots = list.filter((s) => s[1]);
    const beats = list.map((s) => { if (!s[1]) return 2 * k; const isLast = s === flexShots[flexShots.length - 1]; const b = isLast ? flex - given : Math.max(3 * k, Math.round(flex * s[1] / wsum)); given += b; return b; });
    const t0 = t;
    list.forEach((s, i) => { SHOTS.push({ t0: t, t1: t + beats[i] * U, kind: s[0], vo: id }); t += beats[i] * U; });
    VOEV.push({ id, t: +(t0 + LEAD).toFixed(4), d: voLen(id) });
    // captions: split the line into phrases ≤ 46 chars, time by length
    // sentences first, then long sentences split at a comma (or the middle word) so no phrase runs past ~46 chars
    const phrases = [];
    for (const sen of VO[id].split(/(?<=[.!?:])\s+(?=[A-Z])/)) {
      const st = sen.trim();
      if (st.length <= 46) { phrases.push(st); continue; }
      const parts = st.split(/(?<=,)\s|(?<=:)\s/); let cur = '';
      for (const p of parts) { if ((cur + ' ' + p).trim().length > 46 && cur) { phrases.push(cur.trim()); cur = p; } else cur = (cur + ' ' + p).trim(); }
      if (cur.length > 46) { const w = cur.split(' '), h = Math.ceil(w.length / 2); phrases.push(w.slice(0, h).join(' '), w.slice(h).join(' ')); } else if (cur) phrases.push(cur);
    }
    for (let i = 0; i < phrases.length - 1; i++) if ((phrases[i] + ' ' + phrases[i + 1]).length <= 48) { phrases.splice(i, 2, phrases[i] + ' ' + phrases[i + 1]); i--; }   // merge short pieces
    const tot = phrases.reduce((a, p) => a + p.length, 0); let c = t0 + LEAD;
    phrases.forEach((p) => { const d = voLen(id) * p.length / tot; CUES.push({ t0: c, t1: c + d, text: p }); c += d; });
  }
  const FULL = +t.toFixed(3);
  CUES.forEach((q, i) => { const nx = CUES[i + 1]; q.t1 = Math.min(Math.max(q.t1, q.t0 + 1.8), nx ? nx.t0 : FULL); });

  const shotIdx = (tt) => { for (let i = SHOTS.length - 1; i >= 0; i--) if (tt >= SHOTS[i].t0) return i; return 0; };
  const first = (k) => SHOTS.find((s) => s.kind === k);

  // chapters
  const CH = { arm: 1, fromyou: 1, count: 1, chap2: 2, headcam: 2, chestcam: 2, pov: 2, run0: 2, run1: 2, run2: 2, run3: 2, everyday: 2, chap3: 3, annot: 3, chap4: 4, qa: 4, chap5: 5, catalogs: 5, offer: 5, paid: 6, join: 6 };
  const CHNAME = { 1: 'WHY', 2: 'EGOCENTRIC', 3: 'ANNOTATE', 4: 'QUALITY', 5: 'MARKETPLACE', 6: 'EARN' };
  const CHPAL = { 1: 'ember', 2: 'lagoon', 3: 'saffron', 4: 'orchid', 5: 'harbour', 6: 'deep' };
  const RUNPAL = ['ember', 'saffron', 'orchid', 'harbour'];
  const palOf = (s) => PAL[s.kind.startsWith('run') ? RUNPAL[+s.kind[3]] : CHPAL[CH[s.kind]]];
  const CARDS = SHOTS.filter((s) => !s.kind.startsWith('chap'));
  const N = CARDS.length;

  // ───────── shared pieces ─────────
  const rowDrift = (lt, seed, sp = 22, amp = 20) => (j) => (j % 2 ? 1 : -1) * lt * sp + Math.sin(j * 1.7 + seed) * amp;
  function bg(ctx, P, seed, lt, spread = 0.42, density = 0.46) {
    ctx.fillStyle = P.t[2]; ctx.fillRect(0, 0, W, H);
    G.drawPattern(ctx, G.pattern(P.key, seed, { spread, density }), rowDrift(lt, seed));
  }
  function stageDisc(ctx, x, y, r, col, lt) {
    G.disc(ctx, x, y, r, col);
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
    const sx = x - r * 1.6 + E.o3(inv(0.1, 2.6, lt)) * r * 3.2;
    const g = ctx.createLinearGradient(sx - r * 0.5, y - r, sx + r * 0.5, y + r);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.10)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
  }
  // stage arrives as horizontal bands sliding into register from alternating sides
  const bandBuf = G.canvas();
  function assemble(ctx, lt, draw, y0 = 200, y1 = 1080) {
    const p = inv(0, 0.42, lt);
    if (p >= 1) { draw(ctx); return; }
    const b = bandBuf.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, W, H); draw(b);
    const bh = 60;
    for (let y = y0, j = 0; y < y1; y += bh, j++) {
      const d = (j % 2 ? 1 : -1) * (80 + 140 * G.hash(j + 3)) * (1 - E.oExp(clamp(p * 1.25 - (j % 5) * 0.04)));
      ctx.drawImage(bandBuf, 0, y, W, bh, d, y, W, bh);
    }
  }
  function chip(ctx, x, y, text, fg, bgc, p, px = 24) {
    if (p <= 0) return 0;
    ctx.save(); ctx.font = F.mono(px); ctx.letterSpacing = '3px'; ctx.textAlign = 'left';
    const tw = ctx.measureText(text).width + 34, h = Math.round(px * 2);
    ctx.fillStyle = bgc; ctx.fillRect(x, y, tw * p, h);
    ctx.beginPath(); ctx.rect(x, y, tw * p, h); ctx.clip();
    ctx.fillStyle = fg; ctx.fillText(text, x + 17, y + px * 1.36);
    ctx.restore(); return tw;
  }
  // title block (portrait): meta, 1–2 title lines (mask slide-up), sub line, tag chip. y = first title baseline
  function textBlock(ctx, lt, o) {
    const x = 80, y = o.y || 1270, k = o.k || 1, fg = o.fg;
    const lines = Array.isArray(o.title) ? o.title : [o.title];
    let px = o.px || 150;
    ctx.save(); ctx.font = F.en(900, px); ctx.letterSpacing = -0.02 * px + 'px';
    const wmax = Math.max(...lines.map((l) => ctx.measureText(l).width)); ctx.restore();
    if (wmax > 920) px = Math.floor(px * 920 / wmax);
    const lh = px * 0.92;
    if (o.meta) G.typeText(ctx, o.meta, x + 4, y - px * 0.78 - 30, F.mono(24), rgba(fg, 0.75), inv(0, 0.35 * k, lt), { ls: '3px' });
    lines.forEach((ln, i) => G.maskText(ctx, ln, x - px * 0.03, y + i * lh, F.en(900, px), fg, inv(0.08 * i * k, (0.5 + 0.08 * i) * k, lt), { ls: -0.02 * px + 'px' }));
    let yy = y + (lines.length - 1) * lh;
    if (o.sub) { yy += 78; G.maskText(ctx, o.sub, x, yy, F.en(800, 50), fg, inv(0.16 * k, 0.66 * k, lt), { ls: '0px' }); }
    if (o.tag) chip(ctx, x, yy + 34, o.tag, o.tagFg || PAL[o.pk].t[0], o.tagBg || fg, E.oExp(inv(0.25 * k, 0.6 * k, lt)));
  }
  const idx = (s) => String(CARDS.indexOf(s) + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
  const beatPulse = (lt) => { const ph = (lt % B) / B; return ph < 0.2 ? Math.sin(ph / 0.2 * Math.PI) : 0; };
  const onBeat = (lt, b) => E.oExp(inv(b * B, b * B + 0.22, lt));       // eased step that lands on beat b of the shot
  function frameImg(ctx, img, x, y, w, h, col, o = {}) {
    G.rrect(ctx, x - 14, y - 14, w + 28, h + 28, 26, col);
    if (!img) return;
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.clip();
    ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, h);
    const sc = o.contain ? Math.min(w / img.width, h / img.height) * .92 : Math.max(w / img.width, h / img.height);
    const dw = img.width * sc, dh = img.height * sc;
    ctx.drawImage(img, x + (w - dw) / 2, o.top ? y - (o.scroll || 0) * (dh - h) : y + (h - dh) / 2, dw, dh);
    ctx.restore();
  }

  // ───────── cards ─────────
  const CX = 540, CY = 660, CR = 380;
  const K = {};
  K.arm = (ctx, s, lt) => {
    const P = palOf(s); bg(ctx, P, 3, lt);
    assemble(ctx, lt, (c) => { stageDisc(c, CX, CY, CR, P.t[4], lt); G.robotArm(c, CX - 40, CY + 210, 230, clamp(lt / ((s.t1 - s.t0) * .8)), P.fg, G.CREAM); });
    textBlock(ctx, lt, { title: ['ROBOTS ARE', 'LEARNING CHORES'], sub: 'cooking · cleaning · sorting', meta: 'EGVOX  ·  ' + idx(s), fg: P.fg, pk: P.key, px: 140 });
  };
  K.fromyou = (ctx, s, lt) => {
    const P = palOf(s); bg(ctx, P, 4, lt);
    stageDisc(ctx, CX, CY, CR, P.t[4], lt);
    const f = G.figure(ctx, CX, CY + 130, 480, { armR: [2.6 - beatPulse(lt) * .3, .3], armL: [.3, -.2] }, P.fg, P.far, G.CREAM, {});
    textBlock(ctx, lt, { title: 'FROM YOU', sub: 'real human, first-person data', meta: 'EGVOX  ·  ' + idx(s), fg: P.fg, pk: P.key, px: 190 });
  };
  K.count = (ctx, s, lt) => {
    const P = palOf(s); bg(ctx, P, 5, lt);
    stageDisc(ctx, CX, CY, CR, P.t[4], lt);
    const k = E.o5(inv(0.3, 2.2, lt)), n = Math.round(30 * k);
    ctx.save(); ctx.fillStyle = P.fg; ctx.textAlign = 'center'; ctx.font = F.en(900, 300); ctx.letterSpacing = '-8px';
    ctx.fillText('~' + n, CX - 40, CY + 100); ctx.font = F.en(900, 150); ctx.fillText('%', CX + 250, CY + 60);
    ctx.font = F.mono(30); ctx.letterSpacing = '4px'; ctx.fillText('PER YEAR', CX, CY + 190); ctx.restore();
    textBlock(ctx, lt, { title: ['REAL HUMAN', 'DATA'], sub: 'data labeling industry growth', tag: 'SOURCE · AP 2026 · MARKET ESTIMATES', meta: 'EGVOX  ·  ' + idx(s), fg: P.fg, pk: P.key, px: 170 });
  };
  function chapter(ctx, s, lt, num, name) {
    const P = palOf(s);
    ctx.fillStyle = P.t[2]; ctx.fillRect(0, 0, W, H);
    const jump = (j) => (j % 2 ? 1 : -1) * (Math.floor(lt / B) * CELL * .25) + rowDrift(lt, num, 30)(j);
    G.drawPattern(ctx, G.pattern(P.key, 40 + num, { spread: 1, density: .55 }), jump);
    ctx.fillStyle = rgba(P.t[0], .78); ctx.fillRect(0, 760, W, 520);
    G.maskText(ctx, String(num).padStart(2, '0'), 80, 980, F.en(900, 230), P.fg, inv(0, .35, lt), { ls: '-6px' });
    const px = name.length > 9 ? 112 : 140;
    G.maskText(ctx, name, 80, 1180, F.en(900, px), P.fg, inv(.06, .45, lt), { ls: '-3px' });
  }
  K.chap2 = (ctx, s, lt) => chapter(ctx, s, lt, 2, 'EGOCENTRIC');
  K.chap3 = (ctx, s, lt) => chapter(ctx, s, lt, 3, 'ANNOTATE');
  K.chap4 = (ctx, s, lt) => chapter(ctx, s, lt, 4, 'QUALITY');
  K.headcam = (ctx, s, lt) => {
    const P = palOf(s); bg(ctx, P, 6, lt);
    stageDisc(ctx, CX, CY, CR, P.t[4], lt);
    ctx.save(); ctx.beginPath(); ctx.arc(CX, CY, CR, 0, Math.PI * 2); ctx.clip();
    G.figure(ctx, CX, CY + 620, 1150, { armR: [.1, 0], armL: [.1, 0] }, P.t[0], P.t[1], G.ACC, { headcam: inv(B * 1, B * 1 + .3, lt) });
    ctx.restore();
    if (lt > B * 1.5) chip(ctx, CX + 120, CY - 330, 'HEAD CAM', P.t[0], G.ACC, E.oExp(inv(B * 1.5, B * 2, lt)), 26);
    textBlock(ctx, lt, { title: 'HEAD CAM', sub: 'sees exactly what you see', meta: 'EGVOX  ·  ' + idx(s), fg: P.fg, pk: P.key, px: 190 });
  };
  K.chestcam = (ctx, s, lt) => {
    const P = palOf(s); bg(ctx, P, 7, lt);
    stageDisc(ctx, CX, CY, CR, P.t[4], lt);
    ctx.save(); ctx.beginPath(); ctx.arc(CX, CY, CR, 0, Math.PI * 2); ctx.clip();
    G.figure(ctx, CX, CY + 420, 900, { armR: [.5, -.6], armL: [.5, -.6] }, P.t[0], P.t[1], G.ACC, { headcam: 1, chestcam: inv(B * 1, B * 2, lt) });
    ctx.restore();
    textBlock(ctx, lt, { title: 'CHEST CAM', sub: 'hands and tools, steady', meta: 'EGVOX  ·  ' + idx(s), fg: P.fg, pk: P.key, px: 180 });
  };
  K.pov = (ctx, s, lt) => {
    const P = palOf(s); bg(ctx, P, 8, lt);
    assemble(ctx, lt, (c) => {
      G.rrect(c, 110, 260, 860, 760, 36, P.t[0]);
      G.rrect(c, 140, 290, 800, 700, 22, P.t[4]);
      G.rrect(c, 140, 760, 800, 230, 0, P.t[3]);
      G.pan(c, CX, 720, 180, P.t[0], G.ACC);
      G.hands(c, CX, 860, 150, P.t[0], lt);
      G.disc(c, 190, 340, 16, '#ff4a3a');
      c.save(); c.font = F.mono(28); c.letterSpacing = '4px'; c.fillStyle = P.t[0]; c.fillText('REC · POV', 220, 350); c.restore();
      [[150, 300, 1, 1], [930, 300, -1, 1], [150, 980, 1, -1], [930, 980, -1, -1]].forEach(([x, y, dx, dy]) => { G.seg(c, [x, y], [x + dx * 70, y], 10, P.t[0]); G.seg(c, [x, y], [x, y + dy * 70], 10, P.t[0]); });
    });
    textBlock(ctx, lt, { title: 'FIRST PERSON', sub: 'hands in frame, every move', tag: 'EGOCENTRIC VIDEO', meta: 'EGVOX  ·  ' + idx(s), fg: P.fg, pk: P.key, px: 150 });
  };
  const RUN = [['COOKING', 'pan'], ['CLEANING', 'broom'], ['REPAIRS', 'wrench'], ['WAREHOUSE', 'box']];
  function runCard(ctx, s, lt, i) {
    const P = palOf(s); bg(ctx, P, 10 + i, lt, .5);
    stageDisc(ctx, CX, CY, CR, P.t[4], lt * 2);
    const [name, obj] = RUN[i], bob = beatPulse(lt) * 18;
    ctx.save(); ctx.translate(0, -bob);
    if (obj === 'pan') G.pan(ctx, CX - 40, CY - 30, 200, P.t[0], P.t[1]);
    if (obj === 'broom') G.broom(ctx, CX, CY - 80, 220, P.t[0], P.t[1]);
    if (obj === 'wrench') { G.wheel(ctx, CX + 110, CY - 20, 150, P.t[1]); G.wrench(ctx, CX - 80, CY - 40, 190, P.t[0]); }
    if (obj === 'box') { G.box(ctx, CX - 110, CY + 40, 160, P.t[0], P.t[2]); G.box(ctx, CX + 70, CY + 40, 160, P.t[0], P.t[2]); G.box(ctx, CX - 20, CY - 110, 160, P.t[1], P.t[2]); }
    ctx.restore();
    G.hands(ctx, CX, CY + 250, 110, P.t[0], lt);
    textBlock(ctx, lt, { title: name, sub: 'everyday activity', meta: 'EGVOX  ·  ' + idx(s), fg: P.fg, pk: P.key, px: 190, k: .6 });
  }
  K.run0 = (c, s, lt) => runCard(c, s, lt, 0); K.run1 = (c, s, lt) => runCard(c, s, lt, 1); K.run2 = (c, s, lt) => runCard(c, s, lt, 2); K.run3 = (c, s, lt) => runCard(c, s, lt, 3);
  K.everyday = (ctx, s, lt) => {
    const P = palOf(s); bg(ctx, P, 14, lt);
    stageDisc(ctx, CX, CY, CR, P.t[4], lt);
    const cells = [[CX - 150, CY - 150], [CX + 150, CY - 150], [CX - 150, CY + 150], [CX + 150, CY + 150]];
    const one = onBeat(lt, 3);           // all turn one colour on beat 3
    cells.forEach(([x, y], i) => { const p = onBeat(lt, i * .5); if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(p, p); ctx.translate(-x, -y);
      const col = one > .5 ? P.t[0] : PAL[RUNPAL[i]].t[1];
      if (i === 0) G.pan(ctx, x - 20, y, 90, col, P.t[4]); if (i === 1) G.broom(ctx, x, y - 30, 100, col, col); if (i === 2) G.wrench(ctx, x, y, 100, col); if (i === 3) G.box(ctx, x, y, 120, col, P.t[4]);
      ctx.restore(); });
    textBlock(ctx, lt, { title: ['EVERYDAY', '= DATA'], sub: 'your activities train robots', meta: 'EGVOX  ·  ' + idx(s), fg: P.fg, pk: P.key, px: 180 });
  };
  K.annot = (ctx, s, lt) => {
    const P = palOf(s), d = s.t1 - s.t0; bg(ctx, P, 15, lt);
    G.rrect(ctx, 110, 220, 860, 840, 36, P.t[0]);
    G.rrect(ctx, 140, 250, 800, 640, 22, P.t[4]);
    G.pan(ctx, 600, 560, 170, P.t[1], P.t[3]);
    G.hands(ctx, 520, 760, 120, P.t[0], lt);
    const red = '#d6331f';
    G.bbox(ctx, 330, 520, 230, 300, red, 10, onBeat(lt, 1)); G.bbox(ctx, 450, 430, 340, 260, red, 10, onBeat(lt, 2));
    if (lt > 1 * B + .2) chip(ctx, 330, 470, 'HAND', '#fff', red, 1, 22);
    if (lt > 2 * B + .2) chip(ctx, 620, 380, 'PAN', '#fff', red, 1, 22);
    // timeline
    const segs = [['PICK UP', P.t[1]], ['COOK', red], ['PLACE', P.t[2]]];
    segs.forEach(([n, c], i) => { const p = onBeat(lt, 3 + i); if (p <= 0) return; ctx.fillStyle = c; ctx.fillRect(150 + i * 262, 930, 255 * p, 70); if (p >= 1) { ctx.save(); ctx.font = F.mono(24); ctx.letterSpacing = '2px'; ctx.fillStyle = i === 1 ? '#fff' : P.t[0]; ctx.fillText(n, 168 + i * 262, 975); ctx.restore(); } });
    // keypoints on the near hand
    const kp = onBeat(lt, 6);
    if (kp > 0) { const o = [600, 690], pts = [[560, 640], [585, 625], [610, 625], [635, 640], [660, 665]]; pts.forEach((p) => { G.seg(ctx, o, p, 5, rgba('#4b2a9a', kp)); G.disc(ctx, p[0], p[1], 10, '#4b2a9a'); }); G.disc(ctx, o[0], o[1], 12, '#4b2a9a'); }
    textBlock(ctx, lt, { title: ['DATA', 'ANNOTATOR'], sub: 'box · timeline · keypoints', meta: 'EGVOX  ·  ' + idx(s), fg: P.fg, pk: P.key, px: 170, y: 1300 });
  };
  K.qa = (ctx, s, lt) => {
    const P = palOf(s); bg(ctx, P, 16, lt);
    G.rrect(ctx, 110, 230, 860, 820, 40, P.t[4]);
    G.shield(ctx, 830, 380, 90, P.t[1]); G.check(ctx, 830, 380, 70, P.t[4], onBeat(lt, 5));
    [['SPEC', 1], ['SCHEMA', 2], ['CONSENT', 3]].forEach(([n, b], i) => {
      const y = 520 + i * 170; G.rrect(ctx, 170, y - 55, 110, 110, 22, P.t[2]);
      ctx.save(); ctx.font = F.en(900, 72); ctx.fillStyle = P.t[0]; ctx.fillText(n, 320, y + 26); ctx.restore();
      G.check(ctx, 225, y, 80, P.t[4], onBeat(lt, b));
      if (n === 'CONSENT') G.cat(ctx, 860, y + 10, 110, P.t[1]);
    });
    textBlock(ctx, lt, { title: ['QA', 'SPECIALIST'], sub: 'independent checks', tag: 'NEVER YOUR OWN WORK', meta: 'EGVOX  ·  ' + idx(s), fg: P.fg, pk: P.key, px: 170 });
  };
  K.chap5 = (ctx, s, lt) => {
    const P = palOf(s);
    ctx.fillStyle = P.t[2]; ctx.fillRect(0, 0, W, H);
    G.drawPattern(ctx, G.pattern(P.key, 45, { spread: 1, density: .55 }), (j) => (j % 2 ? 1 : -1) * (Math.floor(lt / B) * CELL * .25) + rowDrift(lt, 5, 30)(j));
    const k = E.oBack(inv(B, B + .35, lt), 1.4);
    if (k > 0) { ctx.save(); ctx.translate(CX, 640); ctx.scale(k, k); G.rrect(ctx, -440, -190, 880, 380, 40, '#ffffff'); const im = window.IMG.logo; if (im) { const w = 800, h = w * im.height / im.width; ctx.drawImage(im, -w / 2, -h / 2, w, h); } ctx.restore(); }
    ctx.fillStyle = rgba(P.t[0], .82); ctx.fillRect(0, 980, W, 380);
    G.maskText(ctx, '05', 80, 1150, F.en(900, 150), P.fg, inv(0, .35, lt), { ls: '-4px' });
    G.maskText(ctx, 'MARKETPLACE', 80, 1300, F.en(900, 124), P.fg, inv(.06, .45, lt), { ls: '-3px' });
  };
  K.catalogs = (ctx, s, lt) => {
    const P = palOf(s); bg(ctx, P, 17, lt);
    const a = E.oExp(inv(0, .4, lt)), b = E.oExp(inv(B * 2, B * 2 + .4, lt));
    ctx.save(); ctx.translate(-(1 - a) * W, 0); frameImg(ctx, window.IMG.mk_catalog_desk, 90, 230, 600, 340, P.t[0]); chip(ctx, 90, 600, 'PROJECTS · VENDORS', P.t[0], P.t[4], 1, 24); ctx.restore();
    ctx.save(); ctx.translate((1 - b) * W, 0); frameImg(ctx, window.IMG.mk_freelancer, 640, 470, 330, 560, P.t[0], { top: true, scroll: clamp((lt - B * 2) / 4) * .5 }); chip(ctx, 410, 1050, 'SKILLS · FREELANCERS', P.t[0], P.t[4], 1, 24); ctx.restore();
    textBlock(ctx, lt, { title: ['PROJECTS', '+ SKILLS'], sub: 'vendors post · freelancers list', tag: 'NO PUBLIC PRICES', meta: 'EGVOX  ·  ' + idx(s), fg: P.fg, pk: P.key, px: 160, y: 1290 });
  };
  K.offer = (ctx, s, lt) => {
    const P = palOf(s), d = s.t1 - s.t0; bg(ctx, P, 18, lt);
    stageDisc(ctx, CX, CY, CR, P.t[4], lt);
    const steps = [['PRIVATE OFFER', (c, x, y) => G.envelope(c, x, y, 90, P.t[0], P.t[4])], ['FUNDS RESERVED', (c, x, y) => G.vault(c, x, y, 80, P.t[0], P.t[4], lt * 2)], ['PRIVATE UPLOAD', (c, x, y) => G.cloudUp(c, x, y + 50, 120, P.t[0], P.t[4])]];
    steps.forEach(([n, f], i) => { const p = onBeat(lt, 1 + i * 2); if (p <= 0) return; const y = 420 + i * 230, x = CX - 150;
      ctx.save(); ctx.translate(x, y); ctx.scale(p, p); ctx.translate(-x, -y); f(ctx, x, y); ctx.restore();
      chip(ctx, CX - 20, y - 24, n, P.fg, P.t[0], p, 26); });
    // the price tag, crossed out
    const px = onBeat(lt, 7);
    if (px > 0) { G.tag(ctx, CX + 230, CY - 330, 70, G.ACC); G.seg(ctx, [CX + 150, CY - 380], [lerp(CX + 150, CX + 310, px), lerp(CY - 380, CY - 280, px)], 14, P.t[0]); }
    textBlock(ctx, lt, { title: ['PRIVATE', 'OFFERS'], sub: 'funds reserved before work', tag: 'NO PRICE WARS', meta: 'EGVOX  ·  ' + idx(s), fg: P.fg, pk: P.key, px: 170 });
  };
  K.paid = (ctx, s, lt) => {
    const P = palOf(s); bg(ctx, P, 19, lt, .55);
    stageDisc(ctx, CX, CY, CR, P.t[4], lt);
    G.coinClock(ctx, CX, CY - 20, 230, G.ACC, P.t[0], lt * 3);
    ctx.save(); ctx.font = F.mono(30); ctx.letterSpacing = '5px'; ctx.textAlign = 'center'; ctx.fillStyle = G.CREAM; ctx.fillText('PER ACCEPTED HOUR', CX, CY + 300); ctx.restore();
    textBlock(ctx, lt, { title: ['GET PAID', 'PER HOUR'], sub: 'record to the project spec', tag: 'PAID PER ACCEPTED HOUR', tagBg: G.ACC, tagFg: G.INK, meta: 'EGVOX  ·  ' + idx(s), fg: P.fg, pk: P.key, px: 170 });
  };
  K.join = (ctx, s, lt) => {
    const P = palOf(s), d = s.t1 - s.t0;
    ctx.fillStyle = P.t[2]; ctx.fillRect(0, 0, W, H);
    const stopAt = (j) => d - 2.6 + j * B * .5;      // the rows stop one by one
    G.drawPattern(ctx, G.pattern('deep', 50, { spread: .8, density: .5 }), (j) => (j % 2 ? 1 : -1) * Math.min(lt, Math.max(0, stopAt(j))) * 26);
    const k = E.oBack(inv(0, .4, lt), 1.4);
    ctx.save(); ctx.translate(CX, 520); ctx.scale(k, k); G.rrect(ctx, -440, -180, 880, 360, 40, '#ffffff'); const im = window.IMG.logo; if (im) { const w = 780, h = w * im.height / im.width; ctx.drawImage(im, -w / 2, -h / 2, w, h); } ctx.restore();
    G.maskText(ctx, 'JOIN EGVOX', 80, 920, F.en(900, 150), G.CREAM, inv(.2, .6, lt), { ls: '-4px' });
    G.maskText(ctx, 'earn from your everyday videos', 80, 1000, F.en(800, 50), G.CREAM, inv(.3, .75, lt));
    const u = E.oExp(inv(B * 2, B * 2 + .35, lt)), v = E.oExp(inv(B * 3, B * 3 + .35, lt));
    if (u > 0) { ctx.save(); ctx.globalAlpha = u; G.rrect(ctx, 80, 1060, 920, 120, 60, G.ACC); ctx.font = F.en(900, 64); ctx.fillStyle = G.INK; ctx.textAlign = 'center'; ctx.fillText('www.egvox.com', CX, 1142); ctx.restore(); }
    if (v > 0) { ctx.save(); ctx.globalAlpha = v; G.rrect(ctx, 80, 1210, 920, 120, 60, G.CREAM);
      ctx.strokeStyle = G.INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(170, 1235, 70, 70, 20); ctx.stroke(); ctx.beginPath(); ctx.arc(205, 1270, 17, 0, Math.PI * 2); ctx.stroke(); G.disc(ctx, 226, 1249, 5, G.INK);
      ctx.font = F.en(900, 60); ctx.fillStyle = G.INK; ctx.textAlign = 'center'; ctx.fillText('@egvox.robotics', CX + 50, 1292); ctx.restore(); }
  };

  // ───────── HUD + kit + captions ─────────
  const KIT = (CUT ? CUT.KIT : [['pov', 'cam'], ['annot', 'bbox'], ['qa', 'check'], ['offer', 'store'], ['paid', 'coin']]).filter(([k]) => first(k));
  function hud(ctx, tt, s, P) {
    const fg = P.fg, ch = CH[s.kind];
    ctx.save(); ctx.font = F.mono(22); ctx.letterSpacing = '3px'; ctx.fillStyle = rgba(fg, .82);
    ctx.textAlign = 'left'; ctx.fillText('EGVOX', 64, 84); ctx.fillText('CH.0' + ch + '  ' + CHNAME[ch], 64, 114);
    const ci = CARDS.indexOf(s) >= 0 ? CARDS.indexOf(s) + 1 : CARDS.filter((c) => c.t0 <= tt).length;
    ctx.textAlign = 'right'; ctx.fillText(String(Math.max(1, ci)).padStart(2, '0') + ' / ' + N, W - 64, 84); ctx.fillText('120 BPM', W - 64, 114);
    for (let i = 1; i <= N; i++) { const x = lerp(64, W - 64, (i - 1) / (N - 1)), now = i === ci, done = i < ci; ctx.fillStyle = rgba(fg, now ? 1 : done ? .7 : .25); ctx.fillRect(Math.round(x) - (now ? 2 : 1), 150 - (now ? 12 : 5), now ? 5 : 3, now ? 22 : 12); }
    // the data kit: one icon per finished station, top right
    let kx = W - 90;
    for (const [k, ic] of KIT) { const sh = first(k); if (tt < sh.t1) continue; const p = E.oBack(inv(sh.t1, sh.t1 + .3, tt), 1.6);
      ctx.save(); ctx.translate(kx, 205); ctx.scale(p, p); G.disc(ctx, 0, 0, 26, rgba(fg, .18));
      const c = fg; if (ic === 'cam') G.cam(ctx, 0, 0, 30, c, P.t[2]); if (ic === 'bbox') G.bbox(ctx, -14, -14, 28, 28, c, 5); if (ic === 'check') G.check(ctx, 0, 0, 30, c); if (ic === 'store') G.store(ctx, 0, -6, 15, c, P.t[2]); if (ic === 'coin') G.coinClock(ctx, 0, 0, 15, c, P.t[2], 0);
      ctx.restore(); kx -= 64; }
    ctx.restore();
  }
  function captions(ctx, tt, P) {
    const c = CUES.find((q) => tt >= q.t0 - .01 && tt < q.t1); if (!c) return;
    const lt = tt - c.t0, out = c.t1 - tt;
    const band = P.fg === G.CREAM ? P.t[0] : PAL.deep.t[1];
    ctx.save(); ctx.font = F.en(800, 42);
    const words = c.text.split(' '), lines = []; let cur = '';
    for (const w of words) { const ts = cur ? cur + ' ' + w : w; if (ctx.measureText(ts).width > 860 && cur) { lines.push(cur); cur = w; } else cur = ts; }
    lines.push(cur);
    const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 64, bh = 40 + lines.length * 54, x = 64, y = 1620;
    const p = E.oExp(inv(0, .2, lt)) * E.oExp(inv(0, .18, out));
    ctx.fillStyle = band; ctx.fillRect(x, y, bw * p, bh);
    ctx.beginPath(); ctx.rect(x, y, bw * p, bh); ctx.clip();
    lines.forEach((l, i) => G.maskText(ctx, l, x + 32, y + 64 + i * 54, F.en(800, 42), G.CREAM, inv(.04 + i * .04, .3 + i * .04, lt)));
    ctx.restore();
  }

  // ───────── transitions + frame ─────────
  const TRANS = {};
  SHOTS.forEach((s, i) => { if (!i) return; const k = s.kind; TRANS[i] = k.startsWith('chap') ? 'flip' : k.startsWith('run') ? 'slide' : k === 'join' ? 'quarter' : ['rows', 'cols', 'quarter'][i % 3]; });
  const TA = .12, TB = .26;
  const bufA = G.canvas(), bufB = G.canvas(), bufSub = G.canvas();
  function drawShot(ctx, s, tt) { ctx.save(); (K[s.kind] || (() => {}))(ctx, s, tt - s.t0); ctx.restore(); }
  function composite(ctx, type, p, A, Bc) {
    const S = CELL;
    if (type === 'rows') { ctx.drawImage(A, 0, 0); const n = Math.ceil(H / S); for (let j = 0; j < n; j++) { const pj = E.ioExp(clamp(p * 1.5 - j * .05)), dir = j % 2 ? 1 : -1; ctx.drawImage(A, 0, j * S, W, S, dir * W * .25 * pj, j * S, W, S); ctx.drawImage(Bc, 0, j * S, W, S, -dir * W * (1 - pj), j * S, W, S); } }
    else if (type === 'cols') { const cw = 180; ctx.drawImage(A, 0, 0); for (let i = 0; i < 6; i++) { const pj = E.ioExp(clamp(p * 1.5 - i * .08)), dir = i % 2 ? 1 : -1; ctx.drawImage(Bc, i * cw, 0, cw, H, i * cw, -dir * H * (1 - pj), cw, H); } }
    else if (type === 'slide') { const pj = E.ioExp(p); ctx.drawImage(A, -W * .3 * pj, 0); ctx.drawImage(Bc, W * (1 - pj), 0); }
    else if (type === 'quarter') { ctx.drawImage(A, 0, 0); ctx.save(); ctx.beginPath(); for (let j = 0; j < Math.ceil(H / S); j++) for (let i = 0; i < 6; i++) { const d = (i + j) * .025, r = S * 1.42 * E.o3(clamp((p - d) / .55)); if (r <= 0) continue; const corner = (i + j) % 4, cx = i * S + (corner === 1 || corner === 2 ? S : 0), cy = j * S + (corner >= 2 ? S : 0); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, 0, Math.PI * 2); } ctx.clip(); ctx.drawImage(Bc, 0, 0); ctx.restore(); }
    else if (type === 'flip') { const cols = 6, rows = Math.ceil(H / S); ctx.drawImage(Bc, 0, 0); for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const d = ((i * .6 + j) / (cols * .6 + rows)) * .5, pc = clamp((p - d) / .5), src = pc < .5 ? A : Bc, sx = Math.abs(Math.cos(pc * Math.PI)), x = i * S, y = j * S, w = S * sx; ctx.drawImage(src, x, y, S, S, x + (S - w) / 2, y, Math.max(1, w), S); if (pc > 0 && pc < 1) { ctx.fillStyle = `rgba(0,0,0,${.3 * (1 - sx)})`; ctx.fillRect(x + (S - w) / 2, y, w, S); } } }
  }
  function frame(ctx, tt) {
    const i = shotIdx(tt), s = SHOTS[i], nx = SHOTS[i + 1];
    let tr = null;
    if (nx && tt >= nx.t0 - TA) tr = [i, i + 1]; else if (i > 0 && tt < s.t0 + TB) tr = [i - 1, i];
    if (tr) {
      const ca = bufA.getContext('2d'), cb = bufB.getContext('2d'); ca.setTransform(1, 0, 0, 1, 0, 0); cb.setTransform(1, 0, 0, 1, 0, 0);
      const a = SHOTS[tr[0]], b = SHOTS[tr[1]], p = clamp((tt - (b.t0 - TA)) / (TA + TB));
      drawShot(ca, a, Math.min(tt, a.t1 - 1e-3)); drawShot(cb, b, Math.max(tt, b.t0));
      composite(ctx, TRANS[tr[1]], p, bufA, bufB);
    } else drawShot(ctx, s, tt);
    const P = palOf(s);
    if (!s.kind.startsWith('chap')) hud(ctx, tt, s, P);
    if (!NOCAP) captions(ctx, tt, P);
  }
  const isFast = (tt) => SHOTS.some((s, i) => i && tt >= s.t0 - TA && tt < s.t0 + TB);

  // ───────── page contract ─────────
  const Q = new URLSearchParams(location.search), NOCAP = Q.get('nocap') === '1';
  const ctxMain = document.getElementById('c').getContext('2d');
  window.DUR = FULL;
  window.SHOTS = SHOTS; window.CUES = CUES;
  const EV = [];
  SHOTS.forEach((s, i) => EV.push({ t: +s.t0.toFixed(4), type: 'shot', kind: s.kind, ch: CH[s.kind], t1: +s.t1.toFixed(4) }));
  VOEV.forEach((v) => EV.push({ t: v.t, type: 'vo', id: v.id, d: +v.d.toFixed(3) }));
  for (const [k] of KIT) EV.push({ t: +first(k).t1.toFixed(4), type: 'kit' });
  const cnt = first('count'); if (cnt) EV.push({ t: +(cnt.t0 + 2.2).toFixed(4), type: 'slam' });
  const lg = first('chap5'); EV.push({ t: +(lg.t0 + B).toFixed(4), type: 'logo' });
  const jn = first('join'); EV.push({ t: +jn.t0.toFixed(4), type: 'logo' });
  EV.sort((a, b) => a.t - b.t);
  window.EV = EV;
  window.render = (tt) => {
    const ctx = ctxMain; ctx.setTransform(1, 0, 0, 1, 0, 0); tt = clamp(tt, 0, FULL - 1e-4);
    if (!isFast(tt)) { frame(ctx, tt); return; }
    const NS = 4, shutter = .45 / 24, sc = bufSub.getContext('2d');
    for (let k = 0; k < NS; k++) { sc.setTransform(1, 0, 0, 1, 0, 0); frame(sc, tt - shutter / 2 + shutter * k / (NS - 1)); ctx.globalAlpha = 1 / (k + 1); ctx.drawImage(bufSub, 0, 0); }
    ctx.globalAlpha = 1;
  };
  window.TEXTS = (tt) => { const c = CUES.find((q) => tt >= q.t0 && tt < q.t1); return c ? [{ id: 'cap', text: c.text, x0: 64, y0: 1620, x1: 1000, y1: 1760, pass: true }] : []; };
})();
