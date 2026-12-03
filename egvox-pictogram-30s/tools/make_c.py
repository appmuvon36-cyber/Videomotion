import sys, subprocess, re, json, numpy as np
from scipy.io import wavfile
src, dst = sys.argv[1], sys.argv[2]
SPEC = {'C01': ('V01', 0, None), 'C03': ('V03', 0, 5.90), 'C07': ('V07', 0, 2.86), 'C08': ('V08', 0, None), 'C09': ('V09', 2.06, None)}
dur = {}
for cid, (v, a, b) in SPEC.items():
    fn = f'{src}/{v}.wav'; sr, x = wavfile.read(fn); x = x.astype(np.float32)
    out = subprocess.run(['ffmpeg', '-nostats', '-i', fn, '-af', 'silencedetect=n=-38dB:d=0.18', '-f', 'null', '-'], capture_output=True, text=True).stderr
    st = [float(m) for m in re.findall(r'silence_start: ([\d.]+)', out)]; en = [float(m) for m in re.findall(r'silence_end: ([\d.]+)', out)]
    b = b if b is not None else len(x) / sr
    keep = np.ones(len(x), bool); keep[:int(a * sr)] = False; keep[int(b * sr):] = False
    for s, e in zip(st, en):
        if s > a and e < b and e - s > .16:          # shrink inner pauses to 0.16 s
            c = (s + e) / 2; keep[int((s + .08) * sr):int((e - .08) * sr)] = False
    y = x[keep]; f = int(.012 * sr); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    wavfile.write(f'{dst}/{cid}.wav', sr, y.astype(np.int16)); dur[cid] = round(len(y) / sr, 3)
print(dur, round(sum(dur.values()), 2))
json.dump(dur, open(f'{dst}/dur.json', 'w'))
