"""Storyboard sheet from rendered key frames (storyboard/frames/t_<t>.jpg) + their lines."""
import os, sys, json, textwrap
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = json.load(open(os.path.join(HERE, 'storyboard', 'times.json')))
F = lambda sz, b=True: ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Bold.otf' if b else '/usr/share/fonts/opentype/inter/Inter-Medium.otf', sz)
COLS, TW = 3, 600; TH = TW * 9 // 16; CAP = 130
rows = (len(S) + COLS - 1) // COLS
sheet = Image.new('RGB', (COLS * (TW + 30) + 30, 150 + rows * (TH + CAP + 30)), '#1d1428'); d = ImageDraw.Draw(sheet)
d.text((30, 28), 'BOLT LEARNS A TOWEL · Storyboard · Sci-Fi Sitcom Toon · 16:9', fill='#ffd23a', font=F(44))
d.text((30, 88), 'EgvoX — egocentric video, data annotation, the EgvoX marketplace, join & earn per accepted hour', fill='#ffffff', font=F(24, False))
for i, s in enumerate(S):
    c, r = i % COLS, i // COLS; x, y = 30 + c * (TW + 30), 150 + r * (TH + CAP + 30)
    im = Image.open(os.path.join(HERE, 'storyboard', 'frames', f"t_{s['t']:g}.jpg")).convert('RGB').resize((TW, TH), Image.LANCZOS); sheet.paste(im, (x, y))
    d.rectangle([x, y + TH, x + TW, y + TH + CAP], fill='#fff6e3')
    d.text((x + 12, y + TH + 8), f"{i + 1:02d} · {s['id']} · {s['world'].upper()} · {s['kind']} · {s['t']:.0f}s", fill='#1d1428', font=F(20))
    for k, ln in enumerate(textwrap.wrap(s['line'] or '(music / action)', 62)[:4]): d.text((x + 12, y + TH + 38 + k * 22), ln, fill='#42595B', font=F(17, False))
out = os.path.join(HERE, 'storyboard', 'storyboard.jpg'); sheet.save(out, quality=88); print(out, sheet.size)
