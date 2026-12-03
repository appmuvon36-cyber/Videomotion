// "Pix", EgvoX's pixel mascot: a 16×14 orange critter wearing a tiny head camera. Original character.
// Props and effects share its square-pixel grid (style rule: the low-res sprite against the hi-res UI).
export const ORANGE = '#FC840E', ORANGE_D = '#C9620A', EYE = '#1E2B2D', CAMB = '#22302F', LENS = '#27C2BD';
export function grid({ eyes = 'n', arms = 'down', legs = 'stand', cam = 'head' } = {}) {
  const P = new Map(), put = (c, r, v = 1) => P.set(c + ',' + r, v);
  for (let r = 4; r < 12; r++) for (let c = 3; c <= 12; c++) put(c, r);
  put(3, 4, 0); put(12, 4, 0);                                    // rounded top corners
  if (cam === 'head') { for (let c = 4; c <= 8; c++) for (let r = 1; r <= 3; r++) put(c, r, 3); put(8, 2, 4); put(9, 2, 3); }
  if (cam === 'chest') { for (let c = 6; c <= 9; c++) for (let r = 8; r <= 10; r++) put(c, r, 3); put(9, 9, 4); }
  if (arms === 'up') for (const r of [3, 4, 5, 6]) { put(1, r); put(2, r); put(13, r); put(14, r); }
  else if (arms === 'wave') { for (const r of [7, 8]) { put(1, r); put(2, r); } for (const r of [3, 4, 5, 6]) { put(13, r); put(14, r); } }
  else for (const r of [7, 8]) for (const c of [1, 2, 13, 14]) put(c, r);
  const L = { stand: [[4, 2], [6, 2], [9, 2], [11, 2]], walkA: [[4, 2], [6, 1], [9, 2], [11, 1]], walkB: [[4, 1], [6, 2], [9, 1], [11, 2]], tuck: [[4, 1], [6, 1], [9, 1], [11, 1]] }[legs] || [];
  for (const [c, h] of L) for (let r = 12; r < 12 + h; r++) put(c, r);
  const E = { n: [[5, 6], [5, 7], [10, 6], [10, 7]], r: [[6, 6], [6, 7], [11, 6], [11, 7]], l: [[4, 6], [4, 7], [9, 6], [9, 7]], u: [[5, 5], [5, 6], [10, 5], [10, 6]], d: [[5, 7], [5, 8], [10, 7], [10, 8]],
    blink: [[5, 7], [10, 7]], happy: [[4, 7], [5, 6], [6, 7], [9, 7], [10, 6], [11, 7]], wide: [[5, 5], [5, 6], [5, 7], [10, 5], [10, 6], [10, 7]], shut: [[4, 7], [5, 7], [6, 7], [9, 7], [10, 7], [11, 7]] }[eyes];
  for (const [c, r] of E) put(c, r, 2);
  return [...P].filter(([, v]) => v).map(([k, v]) => { const [c, r] = k.split(',').map(Number); return [c, r, v]; });
}
const COL = { 1: ORANGE, 2: EYE, 3: CAMB, 4: LENS };
// x,y = point under the feet (world coords); px = pixel size; sq>0 squash
export function sprite({ x, y, px = 7, flip = false, sq = 0, op = 1, shadow = 1, ...pose }) {
  let s = '';
  for (let [c, r, v] of grid(pose)) { if (flip) c = 15 - c; s += `<rect x="${c}" y="${r}" width="1.04" height="1.04" fill="${COL[v]}"/>`; }
  for (let c = 3; c <= 12; c++) s += `<rect x="${flip ? 15 - c : c}" y="11" width="1.04" height="1.04" fill="${ORANGE_D}" opacity=".6"/>`;
  const sy = 1 - sq, sx = 1 + sq * .7, w = 16 * px * sx, h = 14 * px * sy;
  const sh = shadow ? `<div style="position:absolute;left:${x - 6 * px}px;top:${y - px * .4}px;width:${12 * px}px;height:${px * .8}px;border-radius:50%;background:rgba(0,0,0,${.15 * shadow})"></div>` : '';
  return sh + `<svg class="px" viewBox="0 0 16 14" width="${w}" height="${h}" style="left:${x - w / 2}px;top:${y - h}px;opacity:${op}" shape-rendering="crispEdges">${s}</svg>`;
}
export function pixart(rows, { x, y, px = 6, pal, op = 1 }) {
  let s = ''; rows.forEach((row, r) => [...row].forEach((ch, c) => { if (pal[ch]) s += `<rect x="${c}" y="${r}" width="1.04" height="1.04" fill="${pal[ch]}"/>`; }));
  return `<svg class="px" viewBox="0 0 ${rows[0].length} ${rows.length}" width="${rows[0].length * px}" height="${rows.length * px}" style="left:${x}px;top:${y}px;opacity:${op}" shape-rendering="crispEdges">${s}</svg>`;
}
export const SPARK = (x, y, px = 6, col = '#F2C14E', op = 1) => pixart(['..y..', '..y..', 'yy.yy', '..y..', '..y..'], { x: x - 2.5 * px, y: y - 2.5 * px, px, op, pal: { y: col } });
export const CHECK = (x, y, px = 6, op = 1) => pixart(['.....g', '....gg', 'g..gg.', 'gggg..', '.gg...'], { x, y, px, op, pal: { g: '#2F9E4F' } });
export const BANG = (x, y, px = 6, op = 1) => pixart(['.kkk.', 'kwwwk', 'kwkwk', 'kwkwk', 'kwwwk', 'kwkwk', 'kwwwk', '.kkk.'], { x, y, px, op, pal: { w: '#fff', k: EYE } });
export const ENVELOPE = (x, y, px = 6, op = 1) => pixart(['kkkkkkkkk', 'kwkwwwkwk', 'kwwkwkwwk', 'kwwwkwwwk', 'kwwwwwwwk', 'kkkkkkkkk'], { x: x - 4.5 * px, y: y - 6 * px, px, op, pal: { k: EYE, w: '#FFF' } });
export const COIN = (x, y, px = 6, op = 1) => pixart(['.yyy.', 'yyoyy', 'yoyyy', 'yyoyy', 'yyyoy', 'yyoyy', '.yyy.'], { x: x - 2.5 * px, y: y - 7 * px, px, op, pal: { y: '#F2C14E', o: '#B8860B' } });
export const STAMP = (x, y, px = 6, op = 1) => pixart(['..kk..', '..kk..', '.kkkk.', 'gggggg', 'gggggg'], { x: x - 3 * px, y: y - 5 * px, px, op, pal: { k: '#6B4A2B', g: '#2F9E4F' } });
export const ZZZ = (x, y, px = 5, op = 1) => pixart(['kkk', '..k', '.k.', 'k..', 'kkk'], { x, y, px, op, pal: { k: EYE } });
export function dust(x, y, t, px = 5, n = 6) {
  if (t <= 0 || t >= 1) return ''; let s = '';
  for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1, k = (i >> 1) + 1, e = 1 - (1 - t) ** 2;
    const dx = side * (16 + k * 15) * e, dy = -(8 + k * 5) * Math.sin(Math.PI * t * .9), sz = px * (1 - t * .7);
    s += `<div style="position:absolute;left:${x + dx - sz / 2}px;top:${y + dy - sz}px;width:${sz}px;height:${sz}px;background:#BFD0D0;opacity:${1 - t}"></div>`; }
  return s;
}
