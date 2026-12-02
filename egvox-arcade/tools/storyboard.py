"""Storyboard sheet: key frames with shot number, framing, time and the line under each."""
import sys, os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FR = os.path.join(HERE, 'storyboard', 'frames')
SHOTS = [
  (3.8,  'G1 · PASANG! · krayon', 'Medium close · cold open', 'Tangan krayon memasang kamera ke ikat kepala Raka.'),
  (16,   'Panggung · judul', 'Wide · pull-back dari layar', 'Logo resmi EgvoX di layar judul · VO 02'),
  (26.5, 'G2 · KENCANGKAN! · kertas', 'Full · push-in', 'Harness X + kamera dada terkunci: KLIK!'),
  (42,   'G3 · LIHAT! · tinta', 'POV insert', 'Sudut pandang orang pertama: tangan + objek terlihat.'),
  (62,   'Panggung · ronde 2', 'Wide · terkunci', 'EgvoX mempertemukan Contributor, Annotator, QA, Vendor, Enterprise.'),
  (73.5, 'G4 · BACA SPEC! · blueprint', 'Insert', 'Capture Spec: mount kepala/dada, 1080p, 30 FPS, consent.'),
  (101.5,'G6 · MINTA IZIN! · riso', 'Medium · GAGAL', 'Orang lain terekam tanpa izin; kartu IZIN jatuh.'),
  (104.2, 'Instant replay', 'Push-in ×1.4 · letterbox', 'TANPA IZIN = DITOLAK. Baterai 3 → 2.'),
  (117.6,'G7 · UNGGAH PRIVAT! · terminal', 'Screen insert', 'Upload privat, SHA-256, karantina → review.'),
  (150.6,'G9 · CEK! · woodcut', 'Close · GAGAL', 'QA karya sendiri = KONFLIK! Baterai 2 → 1.'),
  (167.4,'G9b · CEK LAGI!', 'Close → snap', 'QA Specialist independen: LULUS.'),
  (172,  'Panggung · spotlight', 'Locked · lampu padam', 'Baterai 1. Babak Marketplace: tanpa harga publik.'),
  (181.8,'G10 · REKRUT! · pop art', 'Medium', 'Harga dicoret, Vendor klik RECRUIT FREELANCER.'),
  (193.6,'G11 · PILIH! · 1-bit', 'Screen', 'Private offer terstruktur, tanpa chat → Work Order.'),
  (198.3,'Tile flip', 'Grid → boss', 'Kepingan semua medium berbalik: KIRIM!!!'),
  (208,  'BOSS · KIRIM DATASET!', 'Wide → snap', 'Kartu IZIN yang dulu jatuh jadi Rights Manifest.'),
  (216,  'Panggung · menang', 'Wide · konfeti', 'Contributor dibayar per unit video yang diterima.'),
  (247.6,'End card', 'Push ke layar · REC → STOP', 'Logo EgvoX · www.egvox.com · Google Play & App Store'),
]
COLS, TW = 3, 600
TH = TW * 9 // 16
CAP = 120
rows = (len(SHOTS) + COLS - 1) // COLS
sheet = Image.new('RGB', (COLS * (TW + 30) + 30, 150 + rows * (TH + CAP + 30)), '#053b3f')
d = ImageDraw.Draw(sheet)
def font(sz, bold=True):
    for p in ['/usr/share/fonts/opentype/inter/Inter-Bold.otf' if bold else '/usr/share/fonts/opentype/inter/Inter-Medium.otf']:
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()
d.text((30, 30), 'EGVOX ARCADE · Storyboard · Microgame Frenzy · 16:9 · 4:08', fill='#FDBA27', font=font(44))
d.text((30, 90), 'Edukasi Egocentric Video & Marketplace EgvoX (16 VO scene · logo resmi · mockup UI/UX EgvoX)', fill='#ffffff', font=font(26, False))
for i, (t, title, frame, line) in enumerate(SHOTS):
    c, r = i % COLS, i // COLS
    x, y = 30 + c * (TW + 30), 150 + r * (TH + CAP + 30)
    fn = os.path.join(FR, f't_{t:g}.jpg')
    im = Image.open(fn).convert('RGB').resize((TW, TH), Image.LANCZOS)
    sheet.paste(im, (x, y))
    d.rectangle([x, y + TH, x + TW, y + TH + CAP], fill='#fff6e3')
    d.text((x + 12, y + TH + 8), f'{i + 1:02d}  {title}', fill='#0c1416', font=font(24))
    d.text((x + 12, y + TH + 42), f'{frame} · {t:g} s', fill='#c25e00', font=font(20))
    d.text((x + 12, y + TH + 74), line, fill='#263f42', font=font(19, False))
out = os.path.join(HERE, 'storyboard', 'storyboard.jpg')
sheet.save(out, quality=88); print(out, sheet.size)
