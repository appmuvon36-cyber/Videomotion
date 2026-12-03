"""Storyboard sheet (16:9 key frames) from storyboard/frames/t_<t>.jpg + storyboard/times.json."""
import os, json, re
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = json.load(open(os.path.join(HERE, 'storyboard', 'times.json')))
VO = {}
for m in re.finditer(r"(V\d\d): ['\"](.+?)['\"],\n", open(os.path.join(HERE, 'film.js')).read()): VO[m.group(1)] = m.group(2)
F = lambda sz, b=True: ImageFont.truetype(os.path.join(HERE, 'fonts', 'Poppins-Bold.ttf' if b else 'Poppins-Medium.ttf'), sz)
COLS, TW = 4, 460; TH = TW * 9 // 16; CAP = 96
rows = (len(S) + COLS - 1) // COLS
sheet = Image.new('RGB', (COLS * (TW + 20) + 20, 130 + rows * (TH + CAP + 20)), '#2B2420'); d = ImageDraw.Draw(sheet)
d.text((20, 18), 'EGVOX · "Your Day, Their Data" · Mid-century Cartoon · Storyboard · 16:9', fill='#E8B43A', font=F(38))
d.text((20, 76), 'Egocentric video · history · data annotation · QA · the EgvoX marketplace · how to join', fill='#F4EAD5', font=F(22, False))
def wrap(s, n):
    out, cur = [], ''
    for w in s.split():
        if len(cur) + len(w) + 1 > n: out.append(cur); cur = w
        else: cur = (cur + ' ' + w).strip()
    return out + [cur]
for i, s in enumerate(S):
    c, r = i % COLS, i // COLS; x, y = 20 + c * (TW + 20), 130 + r * (TH + CAP + 20)
    im = Image.open(os.path.join(HERE, 'storyboard', 'frames', f"t_{s['t']:g}.jpg")).convert('RGB').resize((TW, TH), Image.LANCZOS); sheet.paste(im, (x, y))
    d.rectangle([x, y + TH, x + TW, y + TH + CAP], fill='#F4EAD5')
    d.text((x + 8, y + TH + 4), f"{i + 1:02d} · {s['id']} · {s['t']:.1f}s", fill='#2B2420', font=F(18))
    for j, l in enumerate(wrap(VO.get(s['id'], 'Hold on the call to action, then iris-out onto the logo.'), 52)[:3]):
        d.text((x + 8, y + TH + 30 + j * 20), l, fill='#4A3F38', font=F(14, False))
out = os.path.join(HERE, 'storyboard', 'storyboard.jpg'); sheet.save(out, quality=88); print(out, sheet.size)
