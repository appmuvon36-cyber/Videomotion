"""Storyboard sheet (portrait key frames) from storyboard/frames/t_<t>.jpg + storyboard/times.json."""
import os, json
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = json.load(open(os.path.join(HERE, 'storyboard', 'times.json')))
F = lambda sz, b=True: ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Bold.otf' if b else '/usr/share/fonts/opentype/inter/Inter-Medium.otf', sz)
COLS, TW = 7, 260; TH = TW * 16 // 9; CAP = 56
rows = (len(S) + COLS - 1) // COLS
sheet = Image.new('RGB', (COLS * (TW + 20) + 20, 120 + rows * (TH + CAP + 20)), '#102326'); d = ImageDraw.Draw(sheet)
d.text((20, 22), 'EGVOX · Pictogram Motion · 30s Ad Cutdown · 9:16', fill='#FC840E', font=F(40))
d.text((20, 74), 'Egocentric video · data annotation · QA · the EgvoX marketplace · earn per accepted hour', fill='#fff6e3', font=F(20, False))
for i, s in enumerate(S):
    c, r = i % COLS, i // COLS; x, y = 20 + c * (TW + 20), 120 + r * (TH + CAP + 20)
    im = Image.open(os.path.join(HERE, 'storyboard', 'frames', f"t_{s['t']:g}.jpg")).convert('RGB').resize((TW, TH), Image.LANCZOS); sheet.paste(im, (x, y))
    d.rectangle([x, y + TH, x + TW, y + TH + CAP], fill='#fff6e3')
    d.text((x + 8, y + TH + 6), f"{i + 1:02d} · {s['kind']}", fill='#102326', font=F(18))
    d.text((x + 8, y + TH + 30), f"{s['vo']} · {s['t']:.1f}s", fill='#42595B', font=F(15, False))
out = os.path.join(HERE, 'storyboard', 'storyboard.jpg'); sheet.save(out, quality=88); print(out, sheet.size)
