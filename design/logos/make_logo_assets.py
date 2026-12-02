# Builds every logo file from the Canva exports (written 2026-11-30 from the v3 rollout's steps, so each new logo
# version is made the same way). Run with this folder's venv:
#   .venv/bin/python design/logos/make_logo_assets.py design/logos/final/v4 4
# Inputs in that folder: logo-dark-1000.png (Canva logo page, PNG export) and, optionally,
# banner-youtube-2560.png (Canva banner page 2 export).
# Outputs: logo-transparent-dark-1000.png, icon-t<N>-512.png (header logo, transparent), icon-d<N>-32/180/512.png
# (favicons: rounded 32/512, square 180 for iOS), avatar-round-1000.png (logo at 0.90 on the dark ground, so a round
# crop never clips the arrow), cover-facebook-1640x624.png and header-x-1500x500.png (cut from the banner).
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path
D = Path(sys.argv[1]); N = sys.argv[2]

src = np.asarray(Image.open(D / 'logo-dark-1000.png').convert('RGB')).astype(float)
dark = src[..., 0] < 60
from scipy.ndimage import gaussian_filter
def blur(a, r): return gaussian_filter(a.astype(float), r)  # same as PIL's GaussianBlur radius r (sigma r)
w = blur(dark.astype(float), 25) + 1e-6
bg = np.stack([blur(src[..., c] * dark, 25) / w for c in range(3)], -1)
best = None
for f in (np.array([255, 91, 31.]), np.array([243, 234, 217.])):   # orange arrow/R, cream L/triangles
    a = np.clip(((src - bg) * (f - bg)).sum(-1) / (((f - bg) ** 2).sum(-1)), 0, 1)
    err = ((bg + a[..., None] * (f - bg) - src) ** 2).sum(-1)
    if best is None: best = (a, err, np.broadcast_to(f, src.shape))
    else:
        sel = err < best[1]
        best = (np.where(sel, a, best[0]), np.where(sel, err, best[1]), np.where(sel[..., None], f, best[2]))
a, _, fg = best
a[a < 0.02] = 0
t = Image.fromarray(np.dstack([fg, a * 255]).astype(np.uint8), 'RGBA')
bb = t.getbbox(); print('mark bbox', bb)
t.save(D / 'logo-transparent-dark-1000.png')
x0, y0, x1, y1 = bb; s = int(max(x1 - x0, y1 - y0) * 1.04); cx = (x0 + x1) // 2; cy = (y0 + y1) // 2
t.crop((cx - s // 2, cy - s // 2, cx - s // 2 + s, cy - s // 2 + s)).resize((512, 512), Image.LANCZOS).save(D / f'icon-t{N}-512.png')
dk = Image.open(D / 'logo-dark-1000.png').convert('RGBA')
pad = int(s * 0.07); s2 = s + 2 * pad
fav = dk.crop((cx - s2 // 2, cy - s2 // 2, cx - s2 // 2 + s2, cy - s2 // 2 + s2))
def rounded(im, size):
    im = im.resize((size * 4, size * 4), Image.LANCZOS)
    mk = Image.new('L', im.size, 0); ImageDraw.Draw(mk).rounded_rectangle([0, 0, im.size[0] - 1, im.size[1] - 1], radius=int(im.size[0] * 0.22), fill=255)
    im.putalpha(mk); return im.resize((size, size), Image.LANCZOS)
rounded(fav, 512).save(D / f'icon-d{N}-512.png'); rounded(fav, 32).save(D / f'icon-d{N}-32.png')
fav.convert('RGB').resize((180, 180), Image.LANCZOS).save(D / f'icon-d{N}-180.png')
im = Image.open(D / 'logo-dark-1000.png').convert('RGB')
bcx = (x0 + x1) / 2; bcy = (y0 + y1) / 2; sc = 0.90
out = Image.new('RGB', (1000, 1000), (22, 18, 15))
out.paste(im.resize((int(1000 * sc), int(1000 * sc)), Image.LANCZOS), (int(500 - bcx * sc), int(500 - bcy * sc)))
out.save(D / 'avatar-round-1000.png')

bp = D / 'banner-youtube-2560.png'
if bp.exists():
    b = Image.open(bp).convert('RGB'); A = np.asarray(b).astype(int)
    col = (A[450:895].max(-1) > 150).sum(0); xs = np.where(col > 3)[0]
    bx0, bx1 = xs.min(), xs.max(); by0, by1 = 501, 938
    bcx = (bx0 + bx1) / 2; bcy = (by0 + by1) / 2
    def make(W, H, fitw, cyfrac, name):
        k = fitw / (bx1 - bx0); sb = b.resize((round(2560 * k), round(1440 * k)), Image.LANCZOS)
        ox = round(bcx * k - W / 2); oy = round(bcy * k - H * cyfrac); sb.crop((ox, oy, ox + W, oy + H)).save(D / name)
    make(1640, 624, 1500, 0.5, 'cover-facebook-1640x624.png')
    make(1500, 500, 1380, 0.42, 'header-x-1500x500.png')
print('done')
