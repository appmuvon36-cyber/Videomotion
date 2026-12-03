"""EgvoX · Your Day, Their Data — original cool-jazz combo in code (vibraphone, walking pizzicato bass, brushes, flute, celesta),
120 BPM, swung; paper/plastic foley from events.json; narration from assets/vo/trim/Vxx.wav. Writes out/mix.wav (48 kHz stereo)."""
import os, sys, json
import numpy as np
LIB = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, add, limit, click, whoosh, thump, ding, pop, crash, brown, compress
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, 'events.json'))); DUR, EV = E['dur'], E['ev']
N = int((DUR + 2.0) * SR); MUS = np.zeros((N, 2)); FX = np.zeros((N, 2)); VOX = np.zeros((N, 2))
B = 0.5; SW = B * 2 / 3          # swung "and"
rng = np.random.default_rng(7)
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)

def vib(m, d=1.2, trem=5.5, v=1.0):
    tt = t_(d); f = mtof(m)
    x = np.sin(2 * np.pi * f * tt) + .25 * np.sin(2 * np.pi * f * 4 * tt) * env_exp(d, .05) + .08 * np.sin(2 * np.pi * f * 10 * tt) * env_exp(d, .01)
    return x * env_exp(d, .55) * (1 - .35 * (1 - np.cos(2 * np.pi * trem * tt)) / 2) * np.minimum(1, tt / .002) * v
def pizz(m, d=.48):
    tt = t_(d); f = mtof(m); x = sum(np.sin(2 * np.pi * f * k * tt) * (.6 ** k) for k in range(1, 6))
    return lp(x, 900) * env_exp(d, .16) * np.minimum(1, tt / .004)
def flute(m, d):
    tt = t_(d); f = mtof(m) * (1 + .005 * np.sin(2 * np.pi * 5.2 * tt) * np.minimum(1, tt / .3))
    ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(ph) + .18 * np.sin(2 * ph) + .05 * np.sin(3 * ph)
    x += .03 * bp(noise(d), 1500, 6000)
    return x * np.minimum(1, tt / .06) * np.minimum(1, (d - tt) / .08)
def celesta(m, d=.7): tt = t_(d); f = mtof(m); return (np.sin(2 * np.pi * f * tt) + .4 * np.sin(2 * np.pi * f * 3 * tt) * env_exp(d, .05)) * env_exp(d, .25)
def brush_tap(): d = .12; return bp(noise(d), 2500, 9000) * env_exp(d, .035)
def brush_swish(d=.45): tt = t_(d); return bp(noise(d), 1800, 7000) * np.sin(np.pi * tt / d) ** 2
def ride(): d = .6; tt = t_(d); return (bp(noise(d), 5000, 12000) * .5 + sum(np.sin(2 * np.pi * f * tt) for f in (3150, 4420, 5870)) * .05) * env_exp(d, .18)
def kick_soft(): d = .25; tt = t_(d); f = 55 + 60 * np.exp(-tt / .02); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .1)

# chord changes: Fmaj7 – Dm7 – Gm7 – C7 (one bar each), lessons move the key: each lesson its own colour
PROG = [(0, [0, 4, 7, 11]), (9, [0, 3, 7, 10]), (2, [0, 3, 7, 10]), (7, [0, 4, 7, 10])]
SEC = [e for e in EV if e['type'] == 'section']
KEY = {0: 53, 1: 53, 2: 55, 3: 50, 4: 57, 5: 52, 6: 53, 7: 55}
def key_at(t):
    k = 53
    for s in SEC:
        if s['t'] <= t + 1e-6 and s['lesson']: k = KEY[s['lesson']]
        if s['id'] == 'V16' and s['t'] <= t: k = 53
    return k
mute = np.ones(N)
for e in EV:
    if e['type'] == 'silence': mute[int(e['t'] * SR):int((e['t'] + e['dur']) * SR)] = 0
end_t = next(e['t'] for e in EV if e['type'] == 'final')
nb = int(end_t / B)
mel = [12, 14, 16, 19, 16, 14, 12, 9]   # a little vibe motif
for b in range(nb):
    tb = b * B; beat = b % 4; bar = b // 4; k = key_at(tb); root, q = PROG[bar % 4]; r = k + root
    # walking bass: root, 3rd/5th, 5th, chromatic approach to the next root
    nr = k + PROG[(bar + 1) % 4][0]
    note = [r, r + q[1], r + q[2], nr - 1 if (nr - r) % 12 in (0, 5, 7) else nr + 1][beat] - 24
    add(MUS, pizz(note), tb, .42, -.15)
    # brushes: swish on every beat, tap on 2 and 4, a swung ride on the "and"
    add(MUS, brush_swish(), tb - .1, .05, .3)
    if beat in (1, 3): add(MUS, brush_tap(), tb, .22, .25)
    if beat in (0, 2): add(MUS, kick_soft(), tb, .18)
    add(MUS, ride(), tb, .05, .4); add(MUS, ride(), tb + SW, .035, .4)
    # vibraphone comping: chord on 1 (short) and a push on the and-of-2
    if beat == 0: [add(MUS, vib(r + 12 + iv, 1.0), tb, .07, -.3 + i * .2) for i, iv in enumerate(q)]
    if beat == 1: [add(MUS, vib(r + 12 + iv, .6), tb + SW, .055, -.2 + i * .15) for i, iv in enumerate(q)]
# melodic flute phrases: title, the marketplace reveal, and the call to action
for sid, n in (('V01', 6), ('V11', 4), ('V17', 4)):
    s = next(x for x in SEC if x['id'] == sid)
    for i in range(n * 2):
        tb = s['t'] + 1.0 + i * B; k = key_at(tb)
        if tb > end_t - 1: break
        add(MUS, flute(k + 12 + mel[i % 8], B * .95 if i % 4 != 3 else B * 1.9), tb, .06, .1)
# each lesson lands on its own vibraphone chord (glissando into it)
for s in SEC:
    if s['lesson']:
        k = KEY[s['lesson']]
        for j in range(8): add(MUS, vib(k + 12 + j * 2, .25), s['t'] - .32 + j * .035, .05, -.4 + j * .1)
        [add(MUS, vib(k + 12 + iv, 2.2), s['t'], .09, -.3 + i * .2) for i, iv in enumerate([0, 4, 7, 11, 14])]
# final chord
k = 53
[add(MUS, vib(k + 12 + iv, 3.5, trem=4), end_t, .12, -.3 + i * .15) for i, iv in enumerate([0, 4, 7, 11, 14, 21])]
add(MUS, pizz(k - 24, 1.4), end_t, .5); add(MUS, ride(), end_t, .1)
MUS[int((end_t + .01) * SR):] *= 1; MUS[:N] *= mute[:, None]

# foley
def stamp(): return norm(lp(noise(.12), 900) * env_exp(.12, .02) + .6 * thump(1, 90)[:int(.12 * SR)]) if len(thump(1, 90)) >= int(.12 * SR) else norm(lp(noise(.12), 900) * env_exp(.12, .02))
def iris(d): tt = t_(d); return bp(noise(d), 1500, 6000) * np.sin(np.pi * tt / d) ** 2 * .6
def slidewh(up=True): d = .5; tt = t_(d); f = np.linspace(500, 1500, len(tt)) if up else np.linspace(1500, 500, len(tt)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d) * .5
def pip(n=0): d = .12; tt = t_(d); return np.sin(2 * np.pi * (1200 + n * 160) * tt) * env_exp(d, .04)
def pen(d): return bp(noise(d), 2500, 7000) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 9 * t_(d)))) * .5
def flutter(): d = .25; return bp(noise(d), 800, 4000) * env_exp(d, .07) * .6
def coin(): return np.concatenate([np.sin(2 * np.pi * 988 * t_(.06)), np.sin(2 * np.pi * 1319 * t_(.35)) * env_exp(.35, .12)]) * .7
def buzz(): d = .3; tt = t_(d); return np.sign(np.sin(2 * np.pi * 110 * tt)) * env_exp(d, .15) * .25
def lock(): return np.concatenate([click(1.4, 1)[:int(.03 * SR)], np.zeros(int(.04 * SR)), click(.9, 1)[:int(.05 * SR)]])
def chime(n): return sum(celesta(m, 1.0) for m in [76 + n * 2, 83 + n * 2]) * .5
def burst(): return crash(.6)[:int(1.0 * SR)] * .5
def wood(): d = .08; tt = t_(d); return np.sin(2 * np.pi * 900 * tt) * env_exp(d, .015)
def button(): return np.concatenate([click(.8, 1)[:int(.04 * SR)], np.zeros(int(.12 * SR)), click(1.3, .7)[:int(.04 * SR)]])
FXMAP = {
  'stamp': lambda e: (stamp(), .55), 'qastamp': lambda e: (stamp(), .8), 'iris': lambda e: (iris(e.get('dur', .6)), .35), 'slide': lambda e: (slidewh(), .12),
  'swish': lambda e: (whoosh(.35), .25), 'whoosh': lambda e: (whoosh(e.get('dur', .5)), .35), 'pop': lambda e: (pop(), .35), 'pen': lambda e: (pen(e.get('dur', .5)), .3),
  'whistle': lambda e: (slidewh(), .3), 'click': lambda e: (click(1.2, 1), .5), 'buckle': lambda e: (click(.7, 1), .5), 'pip': lambda e: (pip(e.get('n', 0)), .2),
  'truck': lambda e: (iris(e.get('dur', 1)), .12), 'flutter': lambda e: (flutter(), .3), 'burst': lambda e: (burst(), .35), 'wood': lambda e: (wood(), .35),
  'marker': lambda e: (pen(e.get('dur', 1)), .35), 'tick': lambda e: (pen(.18), .5), 'paper': lambda e: (flutter(), .45), 'button': lambda e: (button(), .7),
  'lock': lambda e: (lock(), .6), 'coin': lambda e: (coin(), .35), 'buzz': lambda e: (buzz(), .5), 'chime': lambda e: (chime(e.get('n', 0)), .3), 'final': lambda e: (ding(), .2),
}
for e in EV:
    f = FXMAP.get(e['type'])
    if not f: continue
    x, g = f(e); add(FX, x, max(0, e['t']), g * e.get('gain', 1), float(rng.uniform(-.3, .3)))
# celesta sparkle on every pop
for e in EV:
    if e['type'] == 'pop': add(MUS, celesta(84 + int(rng.integers(0, 5)) * 2, .5), e['t'], .04, .3)
# room tone
add(FX, lp(brown(DUR + 1.5), 500) * .012, 0, 1)

have = 0
for e in EV:
    if e['type'] != 'vo': continue
    fn = os.path.join(HERE, 'assets', 'vo', 'trim', f"{e['id']}.wav")
    if not os.path.exists(fn): continue
    sr, v = wavfile.read(fn); v = v.astype(float) / (32768 if v.dtype == np.int16 else 1)
    if v.ndim > 1: v = v.mean(1)
    v = v / (np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)) + 1e-9) * .14
    add(VOX, compress(v), e['t'], 1.0, 0); have += 1
act = np.zeros(N)
if have: act = np.clip(uniform_filter1d((np.abs(VOX).mean(1) > .01).astype(float), int(.2 * SR)) * 4, 0, 1)
else:
    for e in EV:
        if e['type'] == 'vo': act[int(e['t'] * SR):int((e['t'] + e['d']) * SR)] = 1
act = uniform_filter1d(act, int(.3 * SR))
MUS *= (10 ** (-8 / 20 * act))[:, None]
mix = (MUS * .9 + FX * .7 + VOX) * .9
mix = mix[:int((DUR + .3) * SR)]
mix = np.stack([limit(mix[:, 0], .5), limit(mix[:, 1], .5)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
wavfile.write(os.path.join(HERE, 'out', 'mix.wav'), SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
print('mix.wav', f'{len(mix) / SR:.1f}s', 'vo files:', have)
