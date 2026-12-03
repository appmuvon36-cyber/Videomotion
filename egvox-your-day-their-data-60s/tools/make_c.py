"""Cut the 60 s narration from the full film's trimmed clips: keep the chosen spans, shrink inner pauses to 0.16 s → assets/vo/trim + vo.js."""
import sys, os, re, json, subprocess, numpy as np
from scipy.io import wavfile
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'egvox-toon', 'assets', 'vo', 'trim'); dst = os.path.join(HERE, 'assets', 'vo', 'trim')
SPEC = {'V01': [(0, None)], 'V03': [(0, None)], 'V04': [(0, None)], 'V09': [(2.95, 8.52)], 'V11': [(0, 6.05)], 'V15': [(2.12, 5.50), (9.20, None)], 'V17': [(0, None)]}
dur = {}
for vid, spans in SPEC.items():
    fn = os.path.join(src, vid + '.wav'); sr, x = wavfile.read(fn); x = x.astype(np.float32)
    out = subprocess.run(['ffmpeg', '-nostats', '-i', fn, '-af', 'silencedetect=n=-38dB:d=0.18', '-f', 'null', '-'], capture_output=True, text=True).stderr
    st = [float(m) for m in re.findall(r'silence_start: ([\d.]+)', out)]; en = [float(m) for m in re.findall(r'silence_end: ([\d.]+)', out)]
    parts = []
    for a, b in spans:
        b = b if b is not None else len(x) / sr
        keep = np.zeros(len(x), bool); keep[int(a * sr):int(b * sr)] = True
        for s, e in zip(st, en):
            if s > a and e < b and e - s > .16: keep[int((s + .08) * sr):int((e - .08) * sr)] = False
        y = x[keep].copy(); f = int(.012 * sr); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); parts.append(y)
        parts.append(np.zeros(int(.16 * sr), np.float32))
    y = np.concatenate(parts[:-1]); wavfile.write(os.path.join(dst, vid + '.wav'), sr, y.astype(np.int16)); dur[vid] = round(len(y) / sr, 3)
open(os.path.join(HERE, 'vo.js'), 'w').write('window.VO_DUR = ' + json.dumps(dur) + ';  // cut clips (tools/make_c.py)\n')
print(dur, round(sum(dur.values()), 2))
