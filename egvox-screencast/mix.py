"""How EgvoX Works — score (hi-fi layer: Rhodes, upright bass, brushed kit, glockenspiel; pixel layer: pulse voice for Pix),
UI foley from events.json, narration from assets/vo/trim/Sxx.wav. Writes out/mix.wav (48 kHz stereo)."""
import os, sys, json, numpy as np
LIB = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, add, limit, click, whoosh, pop, ding, compress, brown
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, 'events.json'))); DUR, EV = E['dur'], E['ev']
N = int((DUR + 2) * SR); MUS = np.zeros((N, 2)); CHIP = np.zeros((N, 2)); FX = np.zeros((N, 2)); VOX = np.zeros((N, 2))
B = .6; rng = np.random.default_rng(3)
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
def rhodes(m, d=1.4, v=1.):
    t = t_(d); f = mtof(m); mod = np.sin(2 * np.pi * f * t) * 1.2 * env_exp(d, .25)
    return np.sin(2 * np.pi * f * t + mod) * env_exp(d, .8) * np.minimum(1, t / .004) * v
def ubass(m, d=.55): t = t_(d); f = mtof(m); x = sum(np.sin(2 * np.pi * f * k * t) * .55 ** k for k in range(1, 5)); return lp(x, 700) * env_exp(d, .22) * np.minimum(1, t / .006)
def glock(m, d=.9): t = t_(d); f = mtof(m); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 2.76 * t) * env_exp(d, .05)) * env_exp(d, .35)
def brush(d=.4): t = t_(d); return bp(noise(d), 1800, 7000) * np.sin(np.pi * t / d) ** 2
def snare_b(): d = .16; return bp(noise(d), 1500, 8000) * env_exp(d, .05)
def kick(): d = .3; t = t_(d); f = 50 + 70 * np.exp(-t / .025); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .12)
def hat(): d = .08; return hp(noise(d), 7000) * env_exp(d, .02)
def pulse(m, d=.12, duty=.25):
    t = t_(d); f = mtof(m); ph = (f * t) % 1; x = np.where(ph < duty, 1., -1.) * .5
    return lp(x, 6000) * np.minimum(1, (d - t) / .02).clip(0)
PROG = [(65, [0, 4, 7, 11, 14]), (62, [0, 3, 7, 10, 14]), (67, [0, 3, 7, 10]), (60, [0, 4, 7, 10, 14])]   # Fmaj9 Dm9 Gm7 C9
first = lambda tp: next((e['t'] for e in EV if e['type'] == tp), None)
t_hit = first('hit') or 3.0; end = DUR - .4
mute = np.ones(N)
for e in EV:
    if e['type'] == 'silence': mute[int(e['t'] * SR):int((e['t'] + e['d']) * SR)] = .15
nb = int((end - t_hit) / B)
add(MUS, rhodes(65 - 12, 3.0, .5), .3, .35, -.2); add(MUS, rhodes(69 - 12, 3.0, .5), .3, .3, .2)
for b in range(nb):
    tb = t_hit + b * B; beat = b % 4; bar = b // 4; r, q = PROG[bar % 4]
    add(MUS, ubass([r - 24, r - 24 + q[2], r - 24 + 12, r - 24 + q[2]][beat]), tb, .5)
    if beat in (0, 2): add(MUS, kick(), tb, .35)
    if beat in (1, 3): add(MUS, snare_b(), tb, .2, .1)
    add(MUS, brush(), tb - .1, .06, .25); add(MUS, hat(), tb + B * .66, .07, .35)
    if beat == 0: [add(MUS, rhodes(r - 12 + iv, 2.2, .7), tb, .12, -.3 + i * .15) for i, iv in enumerate(q)]
    if beat == 2 and bar % 2: [add(MUS, rhodes(r - 12 + iv, .8, .6), tb + B * .5, .08, -.2 + i * .1) for i, iv in enumerate(q[:4])]
    if bar % 2 == 0 and beat in (1, 3): add(MUS, glock(r + 12 + q[(bar + beat) % len(q)]), tb, .05, .3)
add(MUS, rhodes(53, 4, .8), end - 1.8, .3); [add(MUS, rhodes(65 + iv, 4, .7), end - 1.8, .12, -.3 + i * .15) for i, iv in enumerate([0, 4, 7, 11, 14])]
MUS *= mute[:, None]
# pixel layer: Pix's voice on jumps, lands, chips; wipes get an 8-bit run
for e in EV:
    k = e['type']
    if k == 'jump': [add(CHIP, pulse(72 + i * 4, .05), e['t'] + i * .035, .12, .2) for i in range(3)]
    elif k == 'land': add(CHIP, pulse(64, .07, .5), e['t'], .1 * e.get('v', .6), .2)
    elif k == 'hit': [add(CHIP, pulse(m, .09), e['t'] + i * .07, .14, .2) for i, m in enumerate([72, 76, 79, 84])]
    elif k == 'wipe': [add(CHIP, pulse(60 + (i * 5) % 24, .06), e['t'] - .3 + i * .05, .08, -.2 + .4 * (i % 2)) for i in range(14)]
    elif k == 'step': add(CHIP, pulse(55, .025, .5), e['t'], .04)
    elif k == 'coin': [add(CHIP, pulse(m + e.get('n', 0), .06), e['t'] + j * .05, .1, .3) for j, m in enumerate([83, 88])]
    elif k == 'success': [add(CHIP, pulse(m, .1), e['t'] + i * .09, .13, .2) for i, m in enumerate([72, 76, 79, 84, 88])]
# UI foley
def key(v=1): return click(1.0 + .2 * rng.random(), v)
def chime(): return sum(glock(m, 1.2) for m in (84, 91)) * .5
def notify(): return np.concatenate([glock(88, .18), glock(84, 1.0)])
def stamp(): d = .14; return lp(noise(d), 800) * env_exp(d, .03)
def tick(): return glock(96, .25)
def freeze(): d = 1.6; t = t_(d); return sum(np.sin(2 * np.pi * mtof(m) * t) for m in (53, 60, 65)) * np.sin(np.pi * t / d) ** 2 * .3
FXM = {'key': lambda e: (key(e.get('v', .8)), .25), 'click': lambda e: (click(.8, 1), .45), 'chip': lambda e: (pop(), .25), 'chime': lambda e: (chime(), .25),
  'notify': lambda e: (notify(), .4), 'whoosh': lambda e: (whoosh(.35), .3), 'pop': lambda e: (pop(), .3), 'drop': lambda e: (stamp(), .5), 'tick': lambda e: (tick(), .25),
  'stamp': lambda e: (stamp(), .9), 'enter': lambda e: (click(.6, 1), .5), 'winopen': lambda e: (whoosh(.5), .25), 'freeze': lambda e: (freeze(), .6), 'wipe': lambda e: (whoosh(.6), .25)}
for e in EV:
    f = FXM.get(e['type'])
    if f: x, g = f(e); add(FX, x, max(0, e['t']), g, float(rng.uniform(-.3, .3)))
add(FX, lp(brown(DUR + 1), 400) * .01, 0, 1)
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
act = uniform_filter1d(act, int(.3 * SR))
MUS *= (10 ** (-8 / 20 * act))[:, None]; CHIP *= (10 ** (-4 / 20 * act))[:, None]
mix = (MUS * .8 + CHIP * .6 + FX * .7 + VOX)[:int((DUR + .2) * SR)] * .9
mix = np.stack([limit(mix[:, 0], .5), limit(mix[:, 1], .5)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
wavfile.write(os.path.join(HERE, 'out', 'mix.wav'), SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
print('mix.wav', f'{len(mix) / SR:.1f}s', 'vo files:', have)
