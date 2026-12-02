"""BOLT LEARNS A TOWEL — synthesized score (one genre cue per world), foley, dialogue (when the VO files exist).
Reads events.json (shots, lines, cues). Writes out/mix.wav (48 kHz stereo). No samples."""
import os, sys, json
import numpy as np
LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, add, limit, click, whoosh, thump, ding, pop, crash
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d
from scipy.signal import fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, 'events.json'))); DUR, EV = E['dur'], E['ev']
N = int((DUR + 2) * SR)
MUS = np.zeros((N, 2)); FX = np.zeros((N, 2)); VOX = np.zeros((N, 2))
rng = np.random.default_rng(7)
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)

def ks(f, d, damp=.996):                       # Karplus–Strong pluck (vectorised by blocks)
    n = max(2, int(SR / f)); out = np.zeros(int(d * SR)); buf = rng.uniform(-1, 1, n)
    for i in range(0, len(out), n):
        seg_ = buf[:min(n, len(out) - i)]; out[i:i + len(seg_)] = seg_
        buf = damp * .5 * (buf + np.roll(buf, -1))
    return out
def theremin(notes, bpm, glide=.07):           # legato sine lead with portamento + delayed vibrato
    beat = 60 / bpm; tot = sum(d for _, d in notes) * beat; n = int(tot * SR)
    f = np.zeros(n); amp = np.zeros(n); pos = 0; prev = None
    for m, d in notes:
        L = int(d * beat * SR); tgt = mtof(m) if m else (prev or 220)
        st = prev or tgt; g_ = int(glide * SR)
        seg_f = np.full(L, tgt); seg_f[:min(g_, L)] = np.linspace(st, tgt, min(g_, L)); f[pos:pos + L] = seg_f
        tt = np.arange(L) / SR; amp[pos:pos + L] = (0 if not m else 1) * np.minimum(1, tt / .03) * np.minimum(1, (L / SR - tt) / .05)
        vib = np.clip((tt - .15) / .2, 0, 1) * .006; f[pos:pos + L] *= 1 + vib * np.sin(2 * np.pi * 5.5 * tt)
        pos += L; prev = tgt if m else prev
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + .25 * np.sin(2 * ph) + .1 * np.sin(3 * ph)) * amp
def kick(): d = .3; tt = t_(d); f = 50 + 100 * np.exp(-tt / .03); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .12))
def snare(): d = .2; tt = t_(d); return norm(bp(noise(d), 1500, 6500) * env_exp(d, .05) + .5 * np.sin(2 * np.pi * 200 * tt) * env_exp(d, .04))
def hat(o=False): d = .18 if o else .04; return norm(bp(noise(d), 7000, 11000) * env_exp(d, .06 if o else .01))
def bassn(m, d, kind='saw'):
    tt = t_(d); f = mtof(m)
    x = sum(np.sin(2 * np.pi * f * k * tt) / k for k in range(1, 8)) if kind == 'saw' else np.sign(np.sin(2 * np.pi * f * tt)) * .6
    return lp(x, 700) * env_exp(d, .25) * np.minimum(1, tt / .005) * np.minimum(1, (d - tt) / .02)
def tuba(m, d): tt = t_(d); f = mtof(m); x = sum(np.sin(2 * np.pi * f * k * tt) / k ** 1.5 for k in range(1, 6)); return lp(x, 500) * np.minimum(1, tt / .05) * np.minimum(1, (d - tt) / .06)
def rhodes(ms, d): tt = t_(d); return norm(sum(np.sin(2 * np.pi * mtof(m) * tt) + .4 * np.sin(2 * np.pi * mtof(m) * 4 * tt) * env_exp(d, .08) for m in ms) * env_exp(d, .9))
def aah(ms, d):
    tt = t_(d); x = sum(sum(np.sin(2 * np.pi * mtof(m) * k * tt * (1 + .004 * np.sin(2 * np.pi * 5 * tt))) / k for k in range(1, 10)) for m in ms)
    x = bp(x, 500, 1300) + .5 * bp(x, 2200, 3200); return norm(x) * np.minimum(1, tt / .2) * np.minimum(1, (d - tt) / .3)
def clank(f=900): d = .25; tt = t_(d); return norm(sum(np.sin(2 * np.pi * f * r * tt) for r in (1, 2.76, 5.4)) * env_exp(d, .05))
def slidewhistle(f0, f1, d): tt = t_(d); f = np.geomspace(f0, f1, len(tt)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, tt / .03) * np.minimum(1, (d - tt) / .05) * .6

MINOR = [0, 2, 3, 5, 7, 8, 10]; MAJOR = [0, 2, 4, 5, 7, 9, 11]
CUES = {   # bpm, root, scale, flavour
  'home': (96, 57, MINOR, 'theme'), 'factory': (112, 52, MINOR, 'clank'), 'swamp': (86, 50, MINOR, 'tuba'),
  'qa': (100, 55, MINOR, 'pizz'), 'market': (104, 60, MAJOR, 'rhodes'), 'beige': (92, 58, MAJOR, 'bossa'), 'end': (104, 60, MAJOR, 'theme'),
}
PROG = [0, 5, 3, 4]   # scale degrees per bar
def deg(root, sc, d, oct=0): return root + sc[d % 7] + 12 * (d // 7 + oct)

# cue regions: one per run of shots in the same world
shots = [e for e in EV if e['type'] == 'shot']
regions = []
for s in shots:
    if regions and regions[-1]['world'] == s['world']: regions[-1]['t1'] = s['t1']
    else: regions.append({'world': s['world'], 't0': s['t'], 't1': s['t1']})
cuts = []   # hard silences (music only)
for e in EV:
    if e['type'] == 'buzzer': cuts.append((e['t'], e['t'] + 1.2))
    if e['type'] == 'coldcut': cuts.append((e['t'], e['t'] + 2.3))
title = next((e for e in EV if e['type'] == 'shot' and e['kind'] == 'title'), None)

for R in regions:
    bpm, root, sc, fl = CUES[R['world']]; B = 60 / bpm; t0 = R['t0']; nb = int((R['t1'] - t0) / B) + 1
    for b in range(nb):
        tb = t0 + b * B
        if tb >= R['t1']: break
        bar, beat = b // 4, b % 4; ch = PROG[bar % 4]
        r0 = deg(root - 12, sc, ch)
        # drum machine (lighter in bossa/pizz)
        if fl in ('theme', 'clank', 'rhodes'):
            if beat in (0, 2): add(MUS, kick(), tb, .5)
            if beat in (1, 3): add(MUS, snare(), tb, .26)
            for k in range(2): add(MUS, hat(), tb + k * B / 2, .08, .3)
        elif fl == 'bossa':
            if beat in (0, 2): add(MUS, kick(), tb, .3)
            for k in (0, .75): add(MUS, hat(), tb + k * B, .06, .3)
        elif fl == 'tuba':
            if beat in (0, 2): add(MUS, kick(), tb, .35)
        elif fl == 'pizz':
            add(MUS, hat(), tb, .06)
        # bass
        if fl == 'tuba': add(MUS, tuba(r0 if beat % 2 == 0 else r0 + 7, B * .9), tb, .4)
        elif fl == 'bossa': add(MUS, bassn(r0 + (7 if beat in (1, 3) else 0), B * .8), tb, .3)
        else: add(MUS, bassn(r0 + (12 if beat == 3 else 0), B * .6, 'square' if fl == 'theme' else 'saw'), tb, .32)
        # flavour
        if fl == 'clank' and beat in (1, 3): add(MUS, clank(700 + 200 * (b % 3)), tb + B * .5, .16, .4)
        if fl == 'pizz':
            for k in range(2): add(MUS, ks(mtof(deg(root, sc, ch + [0, 2, 4, 2][(b * 2 + k) % 4])), .35, .99), tb + k * B / 2, .25, -.3 if k else .3)
        if fl == 'bossa':
            for k, off in enumerate((0, .5, 1.5)):
                if beat in (0, 2): add(MUS, ks(mtof(deg(root, sc, ch + [0, 2, 4][k])), .8, .997), tb + off * B, .18, -.2)
        if fl == 'rhodes' and beat == 0: add(MUS, rhodes([deg(root, sc, ch + k) for k in (0, 2, 4)], B * 4), tb, .2, -.2)
        if fl == 'rhodes' and beat == 0 and bar % 2 == 0: add(MUS, aah([deg(root + 12, sc, ch + k) for k in (0, 4)], B * 7.5), tb, .12, .2)
        if fl == 'tuba' and bar % 4 == 3 and beat == 2: add(MUS, slidewhistle(600, 1400, B * 1.5), tb, .12, .3)
        if fl == 'theme' and beat % 2 == 0: add(MUS, np.sign(np.sin(2 * np.pi * mtof(deg(root + 12, sc, ch + [0, 2, 4, 6][b % 4])) * t_(B * .4))) * env_exp(B * .4, .08) * .3, tb, .1, .35)
    # theremin lead melody (8-bar phrase, chromatic touches), main theme and home/end cues only
    if fl in ('theme',):
        phrase = [(0, 1.5), (2, .5), (3, 1), (2, 1), (4, 2), (None, 2), (3, 1), (2, 1), (1, 1), (0, 1), (-1, 3), (None, 1)]
        notes = [((deg(root + 12, sc, d) if d is not None else None), dd) for d, dd in phrase]
        lead = theremin(notes * 3, bpm)
        add(MUS, lead[:int((R['t1'] - t0) * SR)], t0 + (60 / bpm) * 4, .13, .1)

# hard silences
for a, b in cuts:
    i0, i1 = int(a * SR), int(b * SR); MUS[i0:i1] = 0
    fade = np.linspace(0, 1, int(.05 * SR)); MUS[i1:i1 + len(fade)] *= fade[:, None]

# ———— foley ————
def sub_boom(): d = 1.2; tt = t_(d); f = 70 * np.exp(-tt * 1.5) + 30; return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .5))
def swirl_s(d=.6): tt = t_(d); f = np.geomspace(200, 1800, len(tt)); return norm(bp(noise(d), 300, 4000) * (.5 + .5 * np.sin(2 * np.pi * np.cumsum(f) / SR / 6)) * np.minimum(1, tt / .2))
def buzzer(): d = .9; tt = t_(d); return norm(np.sign(np.sin(2 * np.pi * 110 * tt)) * .6 + np.sign(np.sin(2 * np.pi * 116 * tt)) * .4) * np.minimum(1, (d - tt) / .05)
def boing(): d = .5; tt = t_(d); f = 220 + 120 * np.sin(2 * np.pi * 7 * tt) * np.exp(-tt * 5); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .25))
def glitch(): d = .5; x = np.sign(rng.uniform(-1, 1, int(d * SR))) * (rng.uniform(0, 1, int(d * SR)) > .7); return norm(lp(x, 4000)) * .5
def snap(): d = .08; return norm(bp(noise(d), 800, 5000) * env_exp(d, .01))
for e in EV:
    t, ty = e['t'], e['type']
    if ty == 'gateopen': add(FX, sub_boom(), t, .5); add(FX, swirl_s(1.2), t, .25)
    elif ty == 'swirl': add(FX, swirl_s(.6), t, .35); add(FX, whoosh(.5), t + .3, .25)
    elif ty == 'arrive': add(FX, thump(.8, 90), t, .35); add(FX, pop(.7), t + .05, .2)
    elif ty == 'boing': add(FX, boing(), t, .35)
    elif ty == 'suck': add(FX, whoosh(.7), t, .35)
    elif ty == 'stamp': add(FX, thump(1, 110), t, .5)
    elif ty == 'buzzer': add(FX, buzzer(), t, .32)
    elif ty == 'paw': add(FX, thump(.7, 160), t, .4); add(FX, pop(.5), t, .2)
    elif ty == 'pop': add(FX, pop(1.0), t, .35); add(FX, thump(.6, 140), t, .25)
    elif ty == 'snap': add(FX, snap(), t, .4)
    elif ty == 'ding': add(FX, ding(.8), t, .3)
    elif ty == 'click': add(FX, click(.8), t, .45)
    elif ty == 'whoosh': add(FX, whoosh(.4), t, .3)
    elif ty == 'thunk': add(FX, thump(1, 70), t, .45); add(FX, click(.6), t + .05, .3)
    elif ty == 'glitch': add(FX, glitch(), t, .25)
    elif ty == 'shot' and e['kind'] == 'title': add(FX, crash(.7), t, .1)

# ———— dialogue (one file per line: assets/vo/Lxx_SPEAKER.(mp3|wav), trimmed to assets/vo/trim/Lxx.wav by tools/vo.sh) ————
def robotize(x):
    tt = np.arange(len(x)) / SR
    y = x * (.82 + .18 * np.sin(2 * np.pi * 38 * tt))                     # light ring modulation
    d = int(.006 * SR); y = y + .35 * np.concatenate([np.zeros(d), y[:-d]])  # short comb
    return y
def room(x): ir = np.zeros(int(.06 * SR)); ir[0] = 1; ir[int(.011 * SR)] = .18; ir[int(.023 * SR)] = .1; ir[int(.041 * SR)] = .05; return fftconvolve(x, ir)[:len(x)]
have = 0
for e in EV:
    if e['type'] != 'line': continue
    fn = os.path.join(HERE, 'assets', 'vo', 'trim', f"{e['id']}.wav")
    if not os.path.exists(fn): continue
    sr, v = wavfile.read(fn); v = v.astype(np.float64) / (32768 if v.dtype == np.int16 else 1)
    if v.ndim > 1: v = v.mean(1)
    v = v / (np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)) + 1e-9) * .12        # RMS-match the voices
    if e['sp'] == 'BOLT': v = robotize(v)
    v = room(v); pan = -.12 if e['sp'] == 'DARA' else .12
    add(VOX, v, e['t'], 1.0, pan); have += 1
vmono = np.abs(VOX).mean(1)
act = np.clip(uniform_filter1d((vmono > .01).astype(float), int(.2 * SR)) * 4, 0, 1); act = uniform_filter1d(act, int(.3 * SR))
# without the voice files yet, still duck under the planned lines so the bed level is final
if not have:
    for e in EV:
        if e['type'] == 'line': i0, i1 = int(e['t'] * SR), int((e['t'] + e['d']) * SR); act[i0:i1] = np.maximum(act[i0:i1], 1)
    act = uniform_filter1d(act, int(.3 * SR))
MUS *= (10 ** (-7 / 20 * act))[:, None]
hum = lp(noise(DUR + 2), 180) * .012; MUS[:, 0] += hum[:N]; MUS[:, 1] += hum[:N]
mix = MUS * .8 + FX * .75 + VOX * 1.0
mix = mix * .9; mix = np.stack([limit(mix[:, 0], .7), limit(mix[:, 1], .7)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
wavfile.write(os.path.join(HERE, 'out', 'mix.wav'), SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
print('mix.wav', f'{N / SR:.1f}s', 'voice lines:', have)
