"""Makes public/hand-doc.png, the pen hand of the vertical videos, from public/hand.png.

  python -I -X utf8 tools/tay_doc.py [--tu 641,1450] [--den 465,1950]

hand.png is a long, stretched forearm made for 16:9 frames. In the 9:16 card the whole arm showed and looked
odd ("dài nhìn dị"), so here the forearm fades out along its own axis, from --tu to --den (points on the forearm
axis in hand.png px; pen tip 255,190, wrist at about y 1000, the axis moves x -0.35 per +1 y). The shadow the
16:9 hand gets from CSS (drop-shadow 14px 18px 14px rgba(0,0,0,.28) at HAND_SCALE) is baked in and fades with the
arm, so every frame draws one plain image: no CSS mask or filter.

Prints the line to paste as HAND_DOC in src/doc/theme.ts. The image is stored at twice its on-screen size.
"""
import os
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

HAND_SCALE = 0.34  # keep equal to HAND_SCALE in src/doc/theme.ts
TIP = (255, 190)  # pen tip in hand.png (src/wb/handConfig.ts)
SHADOW = (14, 18, 14, 0.28)  # CSS drop-shadow: dx, dy, blur radius (screen px), opacity

args = sys.argv[1:]


def opt(name, default):
    if name in args:
        k = args.index(name)
        v = args[k + 1]
        del args[k : k + 2]
        return v
    return default


fade_from = tuple(float(v) for v in opt("--tu", "641,1450").split(","))
fade_to = tuple(float(v) for v in opt("--den", "465,1950").split(","))
src = os.path.join("public", "hand.png")
out = os.path.join("public", "hand-doc.png")

k = 2 * HAND_SCALE  # asset px per hand.png px: twice the size it is shown at
im = Image.open(src).convert("RGBA")
w, h = round(im.width * k), round(im.height * k)
# resample with premultiplied alpha, so the cut-out's edge does not pick up dark fringes
im = im.convert("RGBa").resize((w, h), Image.LANCZOS).convert("RGBA")
a = np.asarray(im, dtype=np.float64) / 255.0
rgb, alpha = a[..., :3], a[..., 3]

# canvas with room for the shadow, which falls right and down (screen px to asset px: k / HAND_SCALE)
dx, dy, blur = (v * k / HAND_SCALE for v in SHADOW[:3])
op = SHADOW[3]
sigma = blur / 2  # CSS blur radius is twice the standard deviation
pad = int(np.ceil(max(dx, dy) + 3 * sigma)) + 2
H, W = h + 2 * pad, w + 2 * pad
A = np.zeros((H, W))
A[pad : pad + h, pad : pad + w] = alpha
C = np.zeros((H, W, 3))
C[pad : pad + h, pad : pad + w] = rgb * alpha[..., None]  # premultiplied

# shadow of the whole arm, then the arm over it (the shadow never shows through the arm)
S = np.zeros((H, W))
ox, oy = int(round(dx)), int(round(dy))
S[oy:, ox:] = A[: H - oy, : W - ox]
S = gaussian_filter(S, sigma) * op
out_a = A + S * (1 - A)
out_c = C  # the shadow is black, so it adds nothing to the premultiplied colour

# fade arm and shadow together along the forearm axis (smoothstep)
F = np.array([pad + fade_from[0] * k, pad + fade_from[1] * k])
T = np.array([pad + fade_to[0] * k, pad + fade_to[1] * k])
d = T - F
length = np.hypot(*d)
d /= length
yy, xx = np.mgrid[0:H, 0:W]
u = np.clip(((xx - F[0]) * d[0] + (yy - F[1]) * d[1]) / length, 0, 1)
keep = 1 - u * u * (3 - 2 * u)
out_a *= keep
out_c *= keep[..., None]

# crop to what is left and save straight (not premultiplied) RGBA
ys, xs = np.nonzero(out_a > 1.5 / 255)
x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
out_a, out_c = out_a[y0:y1, x0:x1], out_c[y0:y1, x0:x1]
straight = np.where(out_a[..., None] > 1e-6, out_c / np.maximum(out_a[..., None], 1e-6), 0)
rgba = np.dstack([np.clip(straight, 0, 1), np.clip(out_a, 0, 1)])
Image.fromarray(np.round(rgba * 255).astype(np.uint8), "RGBA").save(out, optimize=True)

w2, h2 = int(x1 - x0), int(y1 - y0)
tip_x, tip_y = round(pad + TIP[0] * k - x0, 1), round(pad + TIP[1] * k - y0, 1)
print(f"{out}: {w2} x {h2}, {os.path.getsize(out) / 1e6:.2f} MB")
print(f"export const HAND_DOC = {{ src: 'hand-doc.png', w: {w2}, h: {h2}, tipX: {tip_x}, tipY: {tip_y}, k: {round(k, 4)} }};")
