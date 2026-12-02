// EGVOX ARCADE: tempo grid and segments (the single source of truth).
// Every picture hit lands on a beat derived from here; mix.py reads the same grid via events.json.

const nonspace = s => s.replace(/\s/g, '').length;
export const readT = s => nonspace(s) / 15 + 1.5;       // DIRECTOR §7 reading time (Latin)

export const R = {               // speed ladder: bpm, character fps, game beats, key (semitone offset)
  1: { bpm: 104, fps: 8,  beats: 8, key: 0 },
  2: { bpm: 120, fps: 10, beats: 7, key: 2 },
  3: { bpm: 136, fps: 12, beats: 7, key: 4 },
  4: { bpm: 150, fps: 24, beats: 8, key: 5 },
};

export const SEGS = [];
let t = 0;
const beat = r => 60 / R[r].bpm;
const roundBeats = (d, r) => Math.ceil(d / beat(r) - 1e-6) * beat(r);

function game(id, cmd, r, o = {}) {
  const d = (o.beats || R[r].beats) * beat(r);
  SEGS.push({ k: 'game', id, cmd, r, t0: t, t1: t + d, beats: o.beats || R[r].beats, ok: o.ok !== false, ...o });
  t += d;
  if (o.ok === false) {             // instant replay: 4 beats
    const rd = 4 * beat(r);
    SEGS.push({ k: 'replay', id, r, t0: t, t1: t + rd, src: SEGS[SEGS.length - 1], cap: o.replayCap });
    t += rd;
  }
}

// a stage dwell that holds a list of host cards, each long enough to read
function stage(cards, r, o = {}) {
  const IN = .33, PUSH = .25, GAP = .45;
  let cur = IN + .12;
  const cs = cards.map(txt => { const c = { txt, a: cur, b: cur + .25 + readT(txt) + .05 }; cur = c.b + GAP; return c; });
  let d = Math.max(cur - GAP + .2 + PUSH, o.min || 0);
  d = roundBeats(d, r);
  SEGS.push({ k: 'stage', r, t0: t, t1: t + d, cards: cs, ...o });
  t += d;
}

function speed(n, r) {         // slot reels: 6 beats
  const d = 6 * beat(r);
  SEGS.push({ k: 'speed', n, r, t0: t, t1: t + d });
  t += d;
}

// ─────────────── the film ───────────────
game('g1', 'PASANG!', 1, { medium: 'crayon', cap: 'kamera kepala' });
stage(['Halo! Aku Lensa, host EGVOX ARCADE.',
       'Ini Raka. Kamera di KEPALA merekam apa yang dilihat matanya.'], 1, { title: true, pull: true });
game('g2', 'KENCANGKAN!', 1, { medium: 'paper' });
stage(['Kamera di DADA: tangan dan benda yang dikerjakan terlihat jelas dan stabil.'], 1);
game('g3', 'LIHAT!', 1, { medium: 'ink' });
stage(['Itulah EGOCENTRIC VIDEO: video dari sudut pandang orang pertama.'], 1);
speed(1, 2);
stage(['EgvoX mempertemukan Contributor, Annotator, QA Specialist, Vendor dan Enterprise.'], 2);
game('g4', 'BACA SPEC!', 2, { medium: 'blue' });
stage(['Setiap project punya Capture Spec: posisi kamera, resolusi, FPS dan consent.'], 2);
game('g5', 'REKAM!', 2, { medium: 'pixel' });
stage(['Rekam aktivitas nyata: gudang, dapur, bengkel, dan lainnya.'], 2);
game('g6', 'MINTA IZIN!', 2, { medium: 'riso', ok: false, replayCap: 'TANPA IZIN = DITOLAK' });
stage(['Merekam orang lain tanpa izin? DITOLAK. Consent itu wajib.'], 2, { lose: 1 });
game('g7', 'UNGGAH PRIVAT!', 2, { medium: 'term' });
stage(['Raw video tidak pernah publik: upload privat, dicek checksum, lalu direview.'], 2);
speed(2, 3);
stage(['Klip diterima! Sekarang giliran Annotator dan QA Specialist.'], 3);
game('g8', 'LABEL!', 3, { medium: 'swiss' });
stage(['Annotator memberi label: aksi, tangan, objek dan waktu.'], 3);
game('g9', 'CEK!', 3, { medium: 'wood', ok: false, replayCap: 'QA KARYA SENDIRI? TIDAK BOLEH' });
stage(['QA harus independen: tidak boleh memeriksa karya sendiri.'], 3, { lose: 2 });
game('g9b', 'CEK LAGI!', 3, { medium: 'wood', other: true });
stage(['Baterai tinggal satu. Babak terakhir: Marketplace!',
       'Vendor mencari talenta di katalog. Tanpa harga publik!'], 4, { spot: true });
game('g10', 'REKRUT!', 4, { medium: 'pop' });
stage(['Harga hanya ada di private offer. Tanpa chat, semua terstruktur.'], 4, { spot: true });
game('g11', 'PILIH!', 4, { medium: 'bit' });
// silence + boss intro (tile flip) + boss
{ const b = beat(4); SEGS.push({ k: 'hush', r: 4, t0: t, t1: t + 4 * b }); t += 4 * b;
  SEGS.push({ k: 'tiles', r: 4, t0: t, t1: t + 6 * b }); t += 6 * b;
  SEGS.push({ k: 'game', id: 'boss', cmd: 'KIRIM DATASET!', r: 4, medium: 'boss', t0: t, t1: t + 24 * b, beats: 24, ok: true }); t += 24 * b; }
stage(['DATASET DITERIMA! Contributor dibayar per unit video yang diterima.'], 4, { win: true });
{ const b = beat(4); SEGS.push({ k: 'end', r: 4, t0: t, t1: t + 40 * b }); t += 40 * b; }

export const DUR = +t.toFixed(3);
export const GAMES = SEGS.filter(s => s.k === 'game');

// lives (battery bars) at time t: a life drops when the stage after a failed game starts
export function livesAt(tt) {
  let n = 3; for (const s of SEGS) if (s.k === 'stage' && s.lose && tt >= s.t0 + .2) n = 3 - s.lose; return n;
}
export const segAt = tt => SEGS.find(s => tt >= s.t0 && tt < s.t1) || SEGS[SEGS.length - 1];
export const prevSeg = s => SEGS[SEGS.indexOf(s) - 1];
export const nextSeg = s => SEGS[SEGS.indexOf(s) + 1];
export const levelOf = s => { const i = GAMES.indexOf(s); return i < 0 ? '' : s.id === 'boss' ? 'BOSS' : `${s.r}-${GAMES.filter(g => g.r === s.r).indexOf(s) + 1}`; };
