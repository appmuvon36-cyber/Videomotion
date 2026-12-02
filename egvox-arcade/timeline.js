// EGVOX ARCADE: tempo grid and segments (the single source of truth).
// The film is cut in 16 VO blocks: each block holds the segments its voice-over talks about (mapped from the
// VO file names → storyboard cards). A block lasts at least its VO length; the stage dwells inside it stretch
// (whole beats) to fit, the microgames keep their length. mix.py reads the same grid via events.json.

const nonspace = s => s.replace(/\s/g, '').length;
export const readT = s => nonspace(s) / 15 + 1.5;       // DIRECTOR §7 reading time (Latin)

export const R = {               // speed ladder: bpm, character fps, game beats, key (semitone offset)
  1: { bpm: 104, fps: 8,  beats: 8, key: 0 },
  2: { bpm: 120, fps: 10, beats: 7, key: 2 },
  3: { bpm: 136, fps: 12, beats: 7, key: 4 },
  4: { bpm: 150, fps: 24, beats: 8, key: 5 },
};

// speech length of each VO (trimmed wavs in assets/vo/trim/), measured with ffprobe
export const VO = { 1: 10.66, 2: 10.09, 3: 14.41, 4: 13.10, 5: 16.31, 6: 12.05, 7: 14.37, 8: 14.40, 9: 13.81, 10: 14.99, 11: 18.19, 12: 10.58, 13: 14.26, 14: 16.83, 15: 11.30, 16: 20.59 };
export const VO_LEAD = .3;      // VO starts this long after its block starts
const VO_TAIL = .6;             // breath after the last word before the next block

const beat = r => 60 / R[r].bpm;
const L = [];                    // segments without times yet
let block = 0;
const push = s => { s.block = block; L.push(s); };

function game(id, cmd, r, o = {}) {
  const beats = o.beats || R[r].beats;
  push({ k: 'game', id, cmd, r, d: beats * beat(r), beats, ok: o.ok !== false, ...o });
  if (o.ok === false) push({ k: 'replay', id, r, d: 4 * beat(r), srcId: id, cap: o.replayCap });
}
function stage(cards, r, o = {}) {
  const IN = .33, PUSH = .25, GAP = .45;
  const need = IN + .12 + cards.reduce((a, c) => a + .25 + readT(c) + .05 + GAP, 0) - GAP + .2 + PUSH;
  push({ k: 'stage', r, d: Math.ceil(Math.max(need, o.min || 0) / beat(r) - 1e-6) * beat(r), txts: cards, ...o });
}
const speed = (n, r) => push({ k: 'speed', n, r, d: 6 * beat(r) });
const B = n => { block = n; };

// ─────────────── the film, block by block (VO scene n → block n) ───────────────
B(1);  game('g1', 'PASANG!', 1, { medium: 'crayon', cap: 'kamera kepala' });
       stage(['Ini Raka. Kamera di KEPALA merekam apa yang dilihat matanya.'], 1, { pull: true });
B(2);  stage(['Halo! Aku Lensa, host EGVOX ARCADE.', 'EgvoX: marketplace data video egocentric.'], 1, { title: true });
B(3);  game('g2', 'KENCANGKAN!', 1, { medium: 'paper' });
       stage(['Kamera di DADA: tangan dan benda yang dikerjakan terlihat jelas dan stabil.'], 1);
B(4);  game('g3', 'LIHAT!', 1, { medium: 'ink' });
       stage(['Itulah EGOCENTRIC VIDEO: video dari sudut pandang orang pertama.'], 1, { ui: 'mk_annot_contoh' });
B(5);  speed(1, 2);
       stage(['EgvoX mempertemukan Contributor, Annotator, QA Specialist, Vendor dan Enterprise.'], 2, { ui: 'mk_market_desk' });
B(6);  game('g4', 'BACA SPEC!', 2, { medium: 'blue' });
       stage(['Setiap project punya Capture Spec: posisi kamera, resolusi, FPS dan consent.'], 2, { ui: 'mk_detail_proj' });
B(7);  game('g5', 'REKAM!', 2, { medium: 'pixel' });
       stage(['Rekam aktivitas nyata: gudang, dapur, bengkel, dan lainnya.'], 2, { ui: 'mk_catalog_desk' });
B(8);  game('g6', 'MINTA IZIN!', 2, { medium: 'riso', ok: false, replayCap: 'TANPA IZIN = DITOLAK' });
       stage(['Merekam orang lain tanpa izin? DITOLAK. Consent itu wajib.'], 2, { lose: 1, ui: 'mk_ops_consent' });
B(9);  game('g7', 'UNGGAH PRIVAT!', 2, { medium: 'term' });
       stage(['Raw video tidak pernah publik: upload privat, dicek checksum, lalu direview.'], 2, { ui: 'mk_upload' });
B(10); speed(2, 3);
       stage(['Klip diterima! Sekarang giliran Annotator dan QA Specialist.'], 3, { ui: 'mk_ops_annot' });
       game('g8', 'LABEL!', 3, { medium: 'swiss' });
       stage(['Annotator memberi label: aksi, tangan, objek dan waktu.'], 3, { ui: 'mk_annot_ws' });
B(11); game('g9', 'CEK!', 3, { medium: 'wood', ok: false, replayCap: 'QA KARYA SENDIRI? TIDAK BOLEH' });
       stage(['QA harus independen: tidak boleh memeriksa karya sendiri.'], 3, { lose: 2, ui: 'mk_ops_qa' });
       game('g9b', 'CEK LAGI!', 3, { medium: 'wood', other: true });
B(12); stage(['Baterai tinggal satu. Babak terakhir: Marketplace!',
              'Vendor mencari talenta di katalog. Tanpa harga publik!'], 4, { spot: true, ui: 'mk_freelancer' });
B(13); game('g10', 'REKRUT!', 4, { medium: 'pop' });
       stage(['Harga hanya ada di private offer. Tanpa chat, semua terstruktur.'], 4, { spot: true, ui: 'mk_vendor_ws' });
       game('g11', 'PILIH!', 4, { medium: 'bit' });
B(14); push({ k: 'hush', r: 4, d: 4 * beat(4) });
       push({ k: 'tiles', r: 4, d: 6 * beat(4) });
       push({ k: 'game', id: 'boss', cmd: 'KIRIM DATASET!', r: 4, medium: 'boss', d: 34 * beat(4), beats: 34, ok: true });
B(15); stage(['DATASET DITERIMA! Contributor dibayar per unit video yang diterima.'], 4, { win: true, ui: 'mk_ops_delivery' });
B(16); push({ k: 'end', r: 4, d: 40 * beat(4) });

// ─────────────── fit each block to its VO ───────────────
for (let b = 1; b <= 16; b++) {
  const segs = L.filter(s => s.block === b), nat = segs.reduce((a, s) => a + s.d, 0);
  let extra = VO_LEAD + VO[b] + (b === 16 ? 2.6 : VO_TAIL) - nat;    // the last block keeps room for REC → STOP and the final chord
  if (extra <= 0) continue;
  const flex = segs.filter(s => s.k === 'stage' || s.k === 'end');
  for (let i = 0; i < flex.length; i++) {
    const s = flex[i], share = extra / (flex.length - i), add = Math.ceil(share / beat(s.r) - 1e-6) * beat(s.r);
    s.d += add; extra -= add;
  }
}

// ─────────────── times + card layout ───────────────
export const SEGS = [];
let t = 0;
for (const s of L) {
  s.t0 = t; s.t1 = t + s.d; t = s.t1;
  if (s.k === 'stage') {          // cards share the dwell evenly (each still ≥ its reading time)
    const IN = .45, PUSH = .25, n = s.txts.length, span = (s.d - IN - PUSH - .2) / n;
    s.cards = s.txts.map((txt, i) => ({ txt, a: IN + i * span, b: IN + (i + 1) * span - .4 }));
  }
  SEGS.push(s);
}
for (const s of SEGS) if (s.k === 'replay') s.src = SEGS.find(x => x.k === 'game' && x.id === s.srcId);

export const DUR = +t.toFixed(3);
export const GAMES = SEGS.filter(s => s.k === 'game');
export const VO_AT = {};          // block → VO start time
for (let b = 1; b <= 16; b++) VO_AT[b] = +(SEGS.find(s => s.block === b).t0 + VO_LEAD).toFixed(3);

export function livesAt(tt) {
  let n = 3; for (const s of SEGS) if (s.k === 'stage' && s.lose && tt >= s.t0 + .2) n = 3 - s.lose; return n;
}
export const segAt = tt => SEGS.find(s => tt >= s.t0 && tt < s.t1) || SEGS[SEGS.length - 1];
export const prevSeg = s => SEGS[SEGS.indexOf(s) - 1];
export const nextSeg = s => SEGS[SEGS.indexOf(s) + 1];
export const levelOf = s => { const i = GAMES.indexOf(s); return i < 0 ? '' : s.id === 'boss' ? 'BOSS' : `${s.r}-${GAMES.filter(g => g.r === s.r).indexOf(s) + 1}`; };
