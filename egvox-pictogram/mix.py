"""EGVOX · PICTOGRAM MOTION — picture-locked score at 120 BPM + per-chapter onset accents + narration (assets/vo/trim/V0x.wav).
Reads events.json (shot onsets, VO starts). Writes out/mix.wav (48 kHz stereo). No samples."""
import os, sys, json
import numpy as np
LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, add, limit, click, whoosh, thump, ding, pop, crash
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, 'events.json'))); DUR, EV = E['dur'], E['ev']
N = int((DUR + 1.5) * SR); MUS = np.zeros((N, 2)); FX = np.zeros((N, 2)); VOX = np.zeros((N, 2))
rng = np.random.default_rng(11); B = 0.5
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)

def kick(): d = .32; tt = t_(d); f = 48 + 120 * np.exp(-tt / .025); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .13))
def snare(): d = .2; tt = t_(d); return norm(bp(noise(d), 1800, 7000) * env_exp(d, .05) + .5 * np.sin(2 * np.pi * 210 * tt) * env_exp(d, .04))
def hat(): d = .04; return norm(bp(noise(d), 7500, 12000) * env_exp(d, .01))
def rim(): d = .05; tt = t_(d); return norm(np.sin(2 * np.pi * 1700 * tt) * env_exp(d, .008) + bp(noise(d), 2000, 6000) * env_exp(d, .004) * .5)
def frame_drum(): d = .35; tt = t_(d); return norm(np.sin(2 * np.pi * (110 + 40 * np.exp(-tt * 30)) * tt) * env_exp(d, .12) + lp(noise(d), 900) * env_exp(d, .02) * .4)
def clap(): d = .15; x = np.zeros(int(d * SR)); [x.__setitem__(slice(int(o * SR), int(o * SR) + int(.02 * SR)), x[int(o * SR):int(o * SR) + int(.02 * SR)] + bp(noise(.02), 900, 5000)) for o in (0, .008, .017)]; return norm(x * env_exp(d, .05))
def marimba(m, d=.5): tt = t_(d); f = mtof(m); return norm((np.sin(2 * np.pi * f * tt) + .3 * np.sin(2 * np.pi * f * 4 * tt) * env_exp(d, .03)) * env_exp(d, .22))
def bass(m, d): tt = t_(d); f = mtof(m); x = sum(np.sin(2 * np.pi * f * k * tt) / k for k in range(1, 6)); return lp(x, 600) * env_exp(d, .3) * np.minimum(1, tt / .004) * np.minimum(1, (d - tt) / .02)
def stab(ms, d=.4):
    tt = t_(d); x = sum(sum(np.sin(2 * np.pi * mtof(m) * (1 + det) * k * tt) / k for k in range(1, 10)) for m in ms for det in (-.006, .006))
    return norm(lp(x, 3000)) * np.minimum(1, tt / .005) * env_exp(d, .16)
def riser(d): tt = t_(d); f = np.geomspace(200, 3000, len(tt)); return norm(bp(noise(d), 400, 6000) * (tt / d) ** 2 + .3 * np.sin(2 * np.pi * np.cumsum(f) / SR) * (tt / d) ** 3)
def shutter(): return norm(np.concatenate([click(1.6, 1)[:int(.03 * SR)], np.zeros(int(.03 * SR)), click(1.2, 1)[:int(.03 * SR)]]))
def squeak(): d = .12; tt = t_(d); return norm(np.sin(2 * np.pi * np.cumsum(np.linspace(2200, 3200, len(tt))) / SR) * env_exp(d, .05)) * .5
def chime(): return norm(sum(np.sin(2 * np.pi * f * t_(.8)) * env_exp(.8, .3) for f in (1318, 1976, 2637)))
def coin(): return norm(np.concatenate([np.sin(2 * np.pi * 988 * t_(.06)), np.sin(2 * np.pi * 1319 * t_(.3)) * env_exp(.3, .12)]))

shots = [e for e in EV if e['type'] == 'shot']
logo_t = [e['t'] for e in EV if e['type'] == 'logo']
end_t = next(e['t'] for e in EV if e['type'] == 'shot' and e['kind'] == 'join')
KEYS = {1: 57, 2: 57, 3: 60, 4: 55, 5: 60, 6: 57}      # A minor-ish → C → G → C → A
PROG = [0, 8, 3, 10]                                     # i – VI – III – VII
SC = [0, 2, 3, 5, 7, 8, 10]
nb = int(DUR / B)
for b in range(nb):
    tb = b * B; beat = b % 4; bar = b // 4
    ch = next((s['ch'] for s in reversed(shots) if s['t'] <= tb + 1e-6), 1)
    root = KEYS[ch] - 24 + PROG[bar % 4]
    if any(lt - B * .5 <= tb < lt for lt in logo_t[:1]): continue       # half a beat of silence before the logo hit
    stopped = tb >= DUR - 2.0                                          # last bars: rows stop, one tick per beat
    if stopped: add(MUS, rim(), tb, .3); continue
    if beat in (0, 2): add(MUS, kick(), tb, .55)
    if beat in (1, 3): add(MUS, snare(), tb, .28)
    if beat == 3: add(MUS, frame_drum(), tb + B * .5, .3)
    for k in range(2): add(MUS, hat(), tb + k * B / 2, .1 if k else .14, .3)
    add(MUS, rim(), tb + B * .75, .07, -.3)
    add(MUS, bass(root, B * .55), tb, .38); add(MUS, bass(root + 12, B * .25), tb + B * .5, .18)
    # marimba motif (8th notes over the chord)
    for k in range(2):
        deg = [0, 2, 4, 2, 5, 4, 2, 1][(b * 2 + k) % 8]
        m = KEYS[ch] + PROG[bar % 4] % 12 + SC[deg % 7] + (12 if deg >= 5 else 0)
        add(MUS, marimba(m, .45), tb + k * B / 2, .13, .25 if k else -.25)
# chapter-card stabs, riser into the marketplace
for s in shots:
    if s['kind'].startswith('chap'): add(MUS, stab([KEYS[s['ch']], KEYS[s['ch']] + 3, KEYS[s['ch']] + 7], .45), s['t'], .3); add(MUS, crash(.5), s['t'], .08)
    if s['kind'] == 'chap5': add(MUS, riser(B * 4), s['t'] - B * 4, .18)
for lt in logo_t: add(MUS, stab([60, 64, 67, 72], .7), lt, .38); add(MUS, crash(.8), lt, .14)

# per-chapter onset accents on every shot start (foley reads the chapter's matter)
ACC = {1: lambda: clap(), 2: lambda: shutter(), 3: lambda: squeak(), 4: lambda: thump(1, 120), 5: lambda: chime(), 6: lambda: coin()}
for s in shots:
    if s['t'] < .01: continue
    add(FX, ACC[s['ch']](), s['t'], .22 if s['ch'] != 5 else .12)
    if not s['kind'].startswith('run'): add(FX, whoosh(.25), s['t'] - .12, .12)
for e in EV:
    if e['type'] == 'kit': add(FX, pop(.8), e['t'], .2)
    if e['type'] == 'slam': add(FX, thump(1, 80), e['t'], .4); add(FX, crash(.6), e['t'], .12)

# narration
have = 0
for e in EV:
    if e['type'] != 'vo': continue
    fn = os.path.join(HERE, 'assets', 'vo', 'trim', f"{e['id']}.wav")
    if not os.path.exists(fn): continue
    sr, v = wavfile.read(fn); v = v.astype(float) / (32768 if v.dtype == np.int16 else 1)
    if v.ndim > 1: v = v.mean(1)
    v = v / (np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)) + 1e-9) * .13
    add(VOX, v, e['t'], 1.0, 0); have += 1
act = np.clip(uniform_filter1d((np.abs(VOX).mean(1) > .01).astype(float), int(.2 * SR)) * 4, 0, 1)
if not have:
    for e in EV:
        if e['type'] == 'vo': i0, i1 = int(e['t'] * SR), int((e['t'] + e['d']) * SR); act[i0:i1] = 1
act = uniform_filter1d(act, int(.3 * SR))
MUS *= (10 ** (-8 / 20 * act))[:, None]
mix = (MUS * .8 + FX * .7 + VOX) * .9
mix = np.stack([limit(mix[:, 0], .5), limit(mix[:, 1], .5)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
wavfile.write(os.path.join(HERE, 'out', 'mix.wav'), SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
print('mix.wav', f'{N / SR:.1f}s', 'vo files:', have)
