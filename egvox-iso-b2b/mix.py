"""From Spec to Dataset — clean electronic pulse + marimba/kalimba, woodblock & shaker, synth bass; station foley from events.json;
narration from assets/vo/trim/Bxx.wav. Writes out/mix.wav."""
import os, sys, json, numpy as np
LIB = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, add, limit, click, whoosh, pop, compress, brown
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, 'events.json'))); DUR, EV = E['dur'], E['ev']
N = int((DUR + 2) * SR); MUS = np.zeros((N, 2)); FX = np.zeros((N, 2)); VOX = np.zeros((N, 2))
B = 60 / 110; rng = np.random.default_rng(5); mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
def marimba(m, d=.6): t = t_(d); f = mtof(m); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 4 * t) * env_exp(d, .03)) * env_exp(d, .18)
def kalimba(m, d=1.0): t = t_(d); f = mtof(m); return (np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * f * 5.4 * t) * env_exp(d, .04)) * env_exp(d, .45)
def sbass(m, d=.5): t = t_(d); f = mtof(m); x = np.tanh(2 * np.sin(2 * np.pi * f * t)); return lp(x, 500) * env_exp(d, .25) * np.minimum(1, t / .005)
def pulse8(m, d=.12): t = t_(d); f = mtof(m); return lp(np.sign(np.sin(2 * np.pi * f * t)) * .4, 2500) * env_exp(d, .05)
def wood(f=900): d = .08; t = t_(d); return np.sin(2 * np.pi * f * t) * env_exp(d, .018)
def shaker(): d = .07; return hp(noise(d), 6000) * env_exp(d, .025)
def kick(): d = .28; t = t_(d); f = 48 + 70 * np.exp(-t / .02); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .12)
def pad(ms, d): t = t_(d); x = sum(np.sin(2 * np.pi * mtof(m) * t) + .3 * np.sin(2 * np.pi * mtof(m) * 2.003 * t) for m in ms); return x * np.minimum(1, t / .6) * np.minimum(1, (d - t) / .8).clip(0) * .2
PROG = [(57, [0, 3, 7, 10]), (53, [0, 4, 7, 11]), (55, [0, 4, 7, 9]), (52, [0, 3, 7, 10])]     # Am7 Fmaj7 G6 Em7
sec = {e['id']: e['t'] for e in EV if e['type'] == 'section'}
start = sec['B01'] + .9; end = DUR - .3; finale = sec['B11']
nb = int((end - start) / B)
for b in range(nb):
    tb = start + b * B; beat = b % 4; bar = b // 4; r, q = PROG[bar % 4]
    dense = 0 if tb < sec['B02'] else 1 if tb < sec['B05'] else 2 if tb < finale else 1
    if beat == 0: add(MUS, pad([r - 12 + i for i in q], 4 * B + .3), tb, .5)
    add(MUS, sbass(r - 24 + (7 if beat == 3 else 0)), tb, .35 if dense else .2)
    if dense and beat in (0, 2): add(MUS, kick(), tb, .3)
    if dense: add(MUS, shaker(), tb + B / 2, .12, .3); add(MUS, wood(1200 if beat % 2 else 800), tb + (B * .75 if beat == 3 else 0), .1, -.3)
    pat = [0, 2, 1, 3, 2, 0, 3, 1]
    for s in range(2 if dense < 2 else 4):
        add(MUS, marimba(r + q[pat[(b * 2 + s) % 8]] + (12 if s % 2 else 0), .5), tb + s * B / (2 if dense < 2 else 4), .09, -.2 + .4 * (s % 2))
# final: one kalimba note per station + resolution
for e in EV:
    if e['type'] == 'note': add(MUS, kalimba(69 + [0, 2, 4, 7, 9, 12, 14, 16][e['n']], 1.4), e['t'], .25, -.4 + e['n'] * .1)
add(MUS, pad([45, 52, 57, 60, 64], 4.5), end - 3.2, .8); [add(MUS, kalimba(m, 2.5), end - 3.2 + i * .06, .2) for i, m in enumerate([69, 72, 76, 81])]
# station foley
def chime(): return sum(kalimba(m, 1.2) for m in (81, 88)) * .5
def tick(): return marimba(93, .2)
def coin(n=0): return np.concatenate([np.sin(2 * np.pi * (1500 + n * 60) * t_(.04)), np.sin(2 * np.pi * (2000 + n * 60) * t_(.25)) * env_exp(.25, .08)]) * .6
def lock(): return np.concatenate([click(1.3, 1)[:int(.03 * SR)], np.zeros(int(.05 * SR)), click(.8, 1)[:int(.05 * SR)]])
def stamp(): d = .16; x = lp(noise(d), 700) * env_exp(d, .035); k = kick()[:len(x)]; x[:len(k)] += k * .5; return x
def scan(d=1): t = t_(d); f = 800 + 1200 * t / d; return np.sin(2 * np.pi * np.cumsum(f) / SR) * .15 * np.sin(np.pi * t / d)
def buzz(): d = .3; t = t_(d); return np.sign(np.sin(2 * np.pi * 110 * t)) * env_exp(d, .14) * .3
def shutter(): return np.concatenate([click(1.6, .7)[:int(.02 * SR)], np.zeros(int(.03 * SR)), click(1.1, .6)[:int(.03 * SR)]])
def hiss(): d = .7; return hp(noise(d), 3000) * np.sin(np.pi * t_(d) / d) * .4
def marker(): d = .5; return bp(noise(d), 2500, 7000) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 9 * t_(d)))) * .4
def thud(): return kick() * .8
def block(n): x = marimba(57 + [0, 3, 7, 10, 12, 15, 19, 22][n % 8], .4); w = wood(700); x[:len(w)] += w; return x
FXM = {'block': lambda e: (block(e.get('n', 0)), .3), 'chime': lambda e: (chime(), .3), 'tick': lambda e: (tick(), .25), 'pop': lambda e: (pop(), .3),
  'scan': lambda e: (scan(e.get('d', 1)), .4), 'buzz': lambda e: (buzz(), .5), 'stamp': lambda e: (stamp(), .7), 'whoosh': lambda e: (whoosh(e.get('d', .5)), .35),
  'coin': lambda e: (coin(e.get('n', 0)), .3), 'lock': lambda e: (lock(), .6), 'shutter': lambda e: (shutter(), .35), 'cut': lambda e: (whoosh(.4), .3), 'hiss': lambda e: (hiss(), .35),
  'marker': lambda e: (marker(), .4), 'thud': lambda e: (thud(), .5)}
for e in EV:
    f = FXM.get(e['type'])
    if f: x, g = f(e); add(FX, x, max(0, e['t']), g, float(rng.uniform(-.3, .3)))
add(FX, lp(brown(DUR + 1), 400) * .008, 0, 1)
have = 0
for e in EV:
    if e['type'] != 'vo': continue
    fn = os.path.join(HERE, 'assets', 'vo', 'trim', e['id'] + '.wav')
    if not os.path.exists(fn): continue
    sr, v = wavfile.read(fn); v = v.astype(float) / 32768
    if v.ndim > 1: v = v.mean(1)
    v = v / (np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)) + 1e-9) * .14
    add(VOX, compress(v), e['t'], 1, 0); have += 1
act = np.zeros(N)
for e in EV:
    if e['type'] == 'vo': act[int(e['t'] * SR):int((e['t'] + e['d']) * SR)] = 1
act = uniform_filter1d(act, int(.3 * SR)); MUS *= (10 ** (-8 / 20 * act))[:, None]
mix = (MUS * .8 + FX * .7 + VOX)[:int((DUR + .2) * SR)] * .9
mix = np.stack([limit(mix[:, 0], .5), limit(mix[:, 1], .5)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
wavfile.write(os.path.join(HERE, 'out', 'mix.wav'), SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
print('mix.wav', f'{len(mix) / SR:.1f}s', 'vo files:', have)
