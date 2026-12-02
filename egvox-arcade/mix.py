"""EGVOX ARCADE: procedural score + foley → out/mix.wav (48 kHz stereo).
Reads events.json (exported from the page: tempo segments and every picture cue), so every hit lands on the grid.
Groove (kick, snare, ghost hats, slap-ish bass, brass stabs) runs throughout; one colour instrument per medium;
silence + heartbeat before the boss. No samples: everything is synthesised here and in $LIB/core/audio/sfx.py."""
import os, sys, json
import numpy as np
LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, add, limit, click, whoosh, thump, ding, pop, heartbeat, crash, step
from scipy.io import wavfile

HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, 'events.json')))
DUR, EV = E['dur'], E['ev']
N = int((DUR + 1.5) * SR)
MUS = np.zeros((N, 2)); FX = np.zeros((N, 2))
rng = np.random.default_rng(3)
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)

# ───────── instruments ─────────
def kick(v=1):
    d = .32; tt = t_(d); f = 48 + 110 * np.exp(-tt / .03)
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .11) + hp(noise(d), 3000) * env_exp(d, .003) * .3) * v
def snare(v=1):
    d = .22; tt = t_(d)
    return norm(bp(noise(d), 1200, 7000) * env_exp(d, .06) + np.sin(2 * np.pi * 190 * tt) * env_exp(d, .04) * .6) * v
def hat(v=1, open_=False):
    d = .2 if open_ else .05
    return norm(hp(noise(d), 7000) * env_exp(d, .07 if open_ else .012)) * v
def bass(m, d, v=1):
    tt = t_(d); f = mtof(m)
    x = sum(np.sin(2 * np.pi * f * k * tt) / k ** 1.3 for k in range(1, 7))
    x = lp(x, 900) * env_exp(d, .22) + bp(noise(d), 1800, 6000) * env_exp(d, .004) * .25    # thumb pop
    a = np.minimum(1, tt / .004); r = np.minimum(1, (d - tt) / .02)
    return x * a * r * v
def brass(ms, d=.28, v=1):
    tt = t_(d); x = np.zeros_like(tt)
    for m in ms:
        f = mtof(m) * (1 + .004 * np.sin(2 * np.pi * 5 * tt))
        saw = sum(np.sin(2 * np.pi * f * k * tt) / k for k in range(1, 12))
        x += saw
    cut = 600 + 3500 * np.exp(-tt / .08)
    y = lp(x, 3200) * (np.minimum(1, tt / .01) * env_exp(d, .18))
    return norm(y) * v
def epiano(ms, d, v=1):
    tt = t_(d); x = sum(np.sin(2 * np.pi * mtof(m) * tt) + .3 * np.sin(2 * np.pi * mtof(m) * 2 * tt) * env_exp(d, .2) for m in ms)
    return norm(x * env_exp(d, .9) * np.minimum(1, tt / .005)) * v
def tone(kind, m, d, v=1):
    tt = t_(d); f = mtof(m); a = np.minimum(1, tt / .003)
    if kind == 'toy':    x = (np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * f * 3.9 * tt) * env_exp(d, .05)) * env_exp(d, .18)
    elif kind == 'kalimba': x = (np.sin(2 * np.pi * f * tt) + .35 * np.sin(2 * np.pi * f * 5.4 * tt) * env_exp(d, .03)) * env_exp(d, .35)
    elif kind == 'flute': x = (np.sin(2 * np.pi * f * tt + .6 * np.sin(2 * np.pi * 5.5 * tt) * np.minimum(1, tt / .3)) + bp(noise(d), f, f * 3) * .25) * np.minimum(1, tt / .06) * np.minimum(1, (d - tt) / .08)
    elif kind == 'mute':  x = lp(sum(np.sin(2 * np.pi * f * k * tt) / k for k in range(1, 8)), 1400) * env_exp(d, .2)
    elif kind == 'pulse': x = np.sign(np.sin(2 * np.pi * f * tt) - .5) * env_exp(d, .09) * .5
    elif kind == 'vibes': x = np.sin(2 * np.pi * f * tt) * env_exp(d, .6) * (1 + .3 * np.sin(2 * np.pi * 6 * tt))
    elif kind == 'square': x = np.sign(np.sin(2 * np.pi * f * tt)) * env_exp(d, .07) * .45
    elif kind == 'clave': x = np.sin(2 * np.pi * 2500 * tt) * env_exp(d, .02); a = 1
    elif kind == 'koto':  # Karplus-Strong
        n = int(SR / f); buf = rng.uniform(-1, 1, n); out = np.zeros(len(tt))
        for i in range(len(tt)): out[i] = buf[i % n]; buf[i % n] = .5 * (buf[i % n] + buf[(i + 1) % n]) * .996
        x = out
    else: x = np.sin(2 * np.pi * f * tt) * env_exp(d, .2)
    return x * a * v

COLOUR = {'crayon': 'toy', 'paper': 'kalimba', 'ink': 'flute', 'blue': 'mute', 'pixel': 'pulse', 'riso': 'vibes',
          'term': 'square', 'swiss': 'clave', 'wood': 'koto', 'pop': 'mute', 'bit': 'square', 'boss': 'pulse'}

# chord loop (minor key on E): i – VI – III – VII, one chord per bar
PROG = [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]]
ROOT = 40   # E2

# ───────── score, segment by segment ─────────
segs = [e for e in EV if e['type'] == 'seg']
bar_i = 0
stop_t = next((e['t'] for e in EV if e['type'] == 'stop'), DUR)
for s in segs:
    t0, t1, bpm, key, k, med = s['t'], s['t1'], s['bpm'], s['key'], s['k'], s.get('medium')
    B = 60 / bpm; nb = int(round((t1 - t0) / B))
    if k == 'hush': continue                                   # real silence (heartbeat only, in foley)
    half = k == 'replay'
    for b in range(nb):
        tb = t0 + b * B
        if tb >= stop_t: break
        bar = (bar_i + b // 4); ch = PROG[bar % 4]; root = ROOT + key + ch[0]
        beat = b % 4
        # drums
        if half:
            if beat in (0, 2): add(MUS, kick(.9), tb, .55)
            if beat == 2: add(MUS, snare(.8), tb, .3)
        else:
            if beat in (0, 2) or (k == 'game' and beat == 3 and bpm >= 136): add(MUS, kick(), tb, .62)
            if beat in (1, 3): add(MUS, snare(), tb, .36, .05)
            for sub in range(4 if bpm >= 120 else 2):
                st = tb + sub * B / (4 if bpm >= 120 else 2)
                add(MUS, hat(.6 if sub % 2 else 1, open_=(sub == 2 and beat == 3)), st, .12 if sub % 2 else .16, .3)
            if beat == 1: add(MUS, snare(.4), tb + B * .75, .07)    # ghost note
        # bass: root, octave pop, fifth
        add(MUS, bass(root, B * .45), tb, .5)
        if not half:
            add(MUS, bass(root + 12, B * .2, .7), tb + B * .5, .32)
            if beat == 2: add(MUS, bass(root + 7, B * .4), tb + B * .25, .3)
        # stage: e-piano chord each bar
        if k in ('stage', 'end') and beat == 0:
            add(MUS, epiano([m + ROOT + 24 + key for m in ch], B * 4), tb, .16, -.2)
        # colour instrument per medium in games: 8th-note arpeggio on chord tones
        if k == 'game' and med in COLOUR:
            kind = COLOUR[med]
            if kind == 'flute':
                if beat % 2 == 0: add(MUS, tone(kind, ROOT + 36 + key + ch[(b // 2) % 3], B * 1.9), tb, .14, .25)
            elif kind == 'clave':
                for st in (0, .75): add(MUS, tone(kind, 0, .08), tb + st * B, .15, .4)
            elif kind == 'mute' and med == 'pop':
                add(MUS, brass([ROOT + 24 + key + c for c in ch], .16), tb + B * .5, .2, .3)
            else:
                subs = 4 if kind == 'pulse' else 2
                for sub in range(subs):
                    m = ROOT + 36 + key + ch[(b * subs + sub) % 3] + (12 if (b * subs + sub) % 6 >= 3 else 0)
                    add(MUS, tone(kind, m, B / subs * (1.6 if kind in ('vibes', 'koto', 'kalimba') else 1)), tb + sub * B / subs, .1 if kind in ('square', 'pulse') else .15, .25 if sub % 2 else -.25)
            if med == 'boss' and beat == 0: add(MUS, brass([ROOT + 24 + key + c for c in ch], .35), tb, .28)
    bar_i += max(1, nb // 4)

# final chord after STOP
add(MUS, epiano([ROOT + 24 + 5 + c for c in [0, 3, 7, 12]], 2.5), stop_t, .3)
add(MUS, crash(.8), stop_t, .12)

# ───────── foley & cues ─────────
def bonk():
    d = .4; tt = t_(d); f = 420 * np.exp(-tt * 3)
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .12) + lp(noise(d), 800) * env_exp(d, .02) * .4)
def glass():
    d = .9; tt = t_(d)
    x = hp(noise(d), 3500) * env_exp(d, .05) + sum(np.sin(2 * np.pi * f * tt) * env_exp(d, .15 + i * .05) * .3 for i, f in enumerate([3100, 4700, 5900, 7300]))
    for i in range(5): x[int((.15 + i * .1) * SR):][:int(.06 * SR)] += np.sin(2 * np.pi * (5000 - i * 400) * t_(.06)) * env_exp(.06, .01) * .4
    return norm(x)
def beep(f=1200, d=.08): tt = t_(d); return np.sign(np.sin(2 * np.pi * f * tt)) * .4 * np.minimum(1, (d - tt) / .005)
def scratch():
    d = .45; tt = t_(d); f = 300 + 900 * np.abs(np.sin(2 * np.pi * 2.2 * tt))
    return norm(bp(noise(d), 500, 3000) * np.abs(np.sin(2 * np.pi * np.cumsum(f) / SR / 40)) * env_exp(d, .25))
def wax():  d = .5; tt = t_(d); return norm(bp(noise(d), 2000, 6000) * (np.abs(np.sin(2 * np.pi * 9 * tt)) ** 2) * np.minimum(1, (d - tt) / .1))
def paperx(): d = .3; return norm(bp(noise(d), 800, 6000) * env_exp(d, .08) * (rng.random(int(d * SR)) > .6))
def chop(): d = .12; tt = t_(d); return norm(hp(noise(d), 1500) * env_exp(d, .015) + np.sin(2 * np.pi * 180 * tt) * env_exp(d, .03))
def typek(): return click(1.6, 1) * .8
def snap(): d = .06; return norm(hp(noise(d), 2500) * env_exp(d, .006))
def reel(d=1.0): tt = t_(d); return norm(bp(noise(d), 1500, 5000) * (.6 + .4 * np.sign(np.sin(2 * np.pi * 28 * tt)))) * np.minimum(1, tt / .1)
def coin(): return np.concatenate([beep(988, .07), beep(1319, .25) * env_exp(.25, .1)])
def tele(): d = .025; return norm(hp(noise(d), 2000) * env_exp(d, .004)) * .6
def claps(n=14, d=2.0):
    x = np.zeros(int(d * SR))
    for i in range(n * 3):
        s = int(rng.uniform(0, d - .1) * SR); c = norm(bp(noise(.06), 900, 4000) * env_exp(.06, .012)) * rng.uniform(.3, 1)
        x[s:s + len(c)] += c
    return norm(x) * np.minimum(1, (d - t_(d)) / .5)

for e in EV:
    t, ty = e['t'], e['type']
    if ty == 'stab':    add(FX, brass([64, 67, 71, 76], .3), t, .42); add(FX, crash(.6), t, .07)
    elif ty == 'whoosh': add(FX, whoosh(.3), t, .28 * e.get('v', 1))
    elif ty == 'trigger': add(FX, click(.8), t, .5); add(FX, thump(.6, 120), t, .25)
    elif ty == 'stampok': add(FX, thump(1, 95), t, .45); add(FX, ding(.6), t + .04, .12)
    elif ty == 'stampbad': add(FX, thump(1, 70), t, .45); add(FX, bonk(), t + .02, .35)
    elif ty == 'crack':  add(FX, glass(), t, .4)
    elif ty == 'card':   add(FX, pop(.6), t, .15); add(FX, paperx(), t, .12)
    elif ty == 'win':    add(FX, ding(.6), t, .14, .2)
    elif ty == 'scratch': add(FX, scratch(), t, .4)
    elif ty == 'reel':   add(FX, reel(1.3), t, .2); add(FX, reel(1.0), t + 1.0, .14)
    elif ty == 'reelstop': add(FX, thump(.8, 140), t, .4); add(FX, click(1.2), t, .3)
    elif ty == 'brassrun':
        for i, m in enumerate([60, 62, 64, 67, 69, 72, 76]): add(FX, brass([m], .14), t - .5 + i * .07, .22)
    elif ty == 'heart':  add(FX, heartbeat(1), t, .55)
    elif ty == 'flip':   add(FX, paperx(), t, .3); add(FX, click(1.1), t, .2)
    elif ty == 'flipall': add(FX, whoosh(.5), t, .4); add(FX, brass([64, 68, 71, 76], .5), t + .3, .4)
    elif ty == 'piece':  add(FX, thump(.8, 110), t, .35); add(FX, click(1.0), t, .25); add(FX, tone('vibes', 76 + e['i'] * 2, .5), t, .15)
    elif ty == 'seal':   add(FX, ding(1), t, .3); add(FX, crash(.7), t, .12)
    elif ty == 'ship':   add(FX, whoosh(.8), t, .35)
    elif ty == 'cheer':  add(FX, claps(16, 2.4), t, .3)
    elif ty == 'stop':   add(FX, click(.6), t, .5); add(FX, beep(880, .2), t + .05, .1)
    elif ty == 'foley':
        k = e['k']
        if k == 'klik' or k == 'buckle' or k == 'macclick': add(FX, click(.9), t, .55); add(FX, thump(.5, 160), t, .2)
        elif k == 'squeak': add(FX, wax(), t, .25)
        elif k == 'paper':  add(FX, paperx(), t, .3)
        elif k == 'chop':   add(FX, chop(), t, .35)
        elif k == 'type':   add(FX, typek(), t, .35)
        elif k == 'stamp':  add(FX, thump(1, 90), t, .4)
        elif k == 'coin':   add(FX, coin(), t, .25)
        elif k == 'step8':  add(FX, beep(220, .04), t, .12)
        elif k == 'bonk':   add(FX, bonk(), t, .5); add(FX, thump(1, 60), t, .3)
        elif k == 'beep':   add(FX, beep(1500, .12), t, .2)
        elif k == 'lock':   add(FX, thump(.9, 80), t, .35); add(FX, click(.7), t, .4)
        elif k == 'tele':   add(FX, tele(), t, .25)
        elif k == 'snap':   add(FX, snap(), t, .35)
        elif k == 'stampok': add(FX, thump(1, 90), t, .45); add(FX, ding(.5), t + .03, .12)
        elif k == 'slash':  add(FX, whoosh(.2), t, .35)
        elif k == 'pow':    add(FX, crash(.9), t, .25); add(FX, thump(1, 70), t, .4)
        elif k == 'ding':   add(FX, ding(.7), t, .2)

# ───────── voice-over (16 scenes, user-supplied) with ducking ─────────
from scipy.io import wavfile as _wf
from scipy.ndimage import uniform_filter1d
VOX = np.zeros(N)
for e in EV:
    if e['type'] != 'vo': continue
    sr, v = _wf.read(os.path.join(HERE, 'assets', 'vo', 'trim', f"vo{e['n']:02d}.wav"))
    v = v.astype(np.float64) / (32768 if v.dtype == np.int16 else 1)
    if v.ndim > 1: v = v.mean(1)
    assert sr == SR, sr
    s0 = int(e['t'] * SR); VOX[s0:s0 + len(v)] += v[:max(0, N - s0)]
# normalise speech to a steady level, then build the duck envelope (attack ~80 ms, release ~350 ms)
pk = np.percentile(np.abs(VOX[VOX != 0]), 99.5) if np.any(VOX) else 1
VOX = VOX / pk * .8
act = uniform_filter1d((np.abs(VOX) > .02).astype(float), int(.25 * SR))
act = np.clip(act * 4, 0, 1); act = uniform_filter1d(act, int(.35 * SR))
duck_m = 10 ** (-11 / 20 * act); duck_f = 10 ** (-6 / 20 * act)
MUS *= duck_m[:, None]; FX *= duck_f[:, None]

# ambience: thin studio hum under the stage
hum = lp(noise(DUR + 1.5), 220) * .02
MUS[:len(hum), 0] += hum[:N]; MUS[:len(hum), 1] += hum[:N]

mix = MUS * .72 + FX * .7 + VOX[:, None] * 1.0
mix = mix * .9
mix = np.stack([limit(mix[:, 0], .7), limit(mix[:, 1], .7)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
out = os.path.join(HERE, 'out', 'mix.wav')
wavfile.write(out, SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
print(out, f'{N / SR:.1f}s')
