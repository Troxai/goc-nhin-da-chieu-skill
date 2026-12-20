"""Lays all the covers of a series out on one sheet, in number order, for the owner to approve at a glance.

  python -I -X utf8 tools/luoi_bia.py ../20-video [--cot 5] [--rong 300] [--ra ../20-video/bia-tong-hop.jpg]

Reads <folder>/NN-slug/NN-slug-bia.jpg; each cover gets its number on a small dark tag in the top left corner.
"""
import glob
import os
import sys

import cv2
import numpy as np

args = sys.argv[1:]


def opt(name, default):
    if name in args:
        k = args.index(name)
        v = args[k + 1]
        del args[k : k + 2]
        return v
    return default


cols = int(opt("--cot", "5"))
W = int(opt("--rong", "300"))
root = os.path.abspath(args[0] if args else os.path.join("..", "20-video"))
out = opt("--ra", os.path.join(root, "bia-tong-hop.jpg"))
covers = sorted(glob.glob(os.path.join(root, "[0-9][0-9]-*", "*-bia.jpg")))
if not covers:
    sys.exit(f"không thấy ảnh bìa trong {root}")
GAP, BG = 16, (24, 20, 18)
tiles = []
for f in covers:
    im = cv2.imdecode(np.fromfile(f, np.uint8), cv2.IMREAD_COLOR)
    h = int(im.shape[0] * W / im.shape[1])
    im = cv2.resize(im, (W, h), interpolation=cv2.INTER_AREA)
    num = os.path.basename(os.path.dirname(f))[:2]
    cv2.rectangle(im, (0, 0), (58, 36), (20, 20, 20), -1)
    cv2.putText(im, num, (8, 27), cv2.FONT_HERSHEY_SIMPLEX, 0.85, (82, 203, 255), 2, cv2.LINE_AA)
    tiles.append(im)
H = max(t.shape[0] for t in tiles)
rows = (len(tiles) + cols - 1) // cols
sheet = np.full((GAP + rows * (H + GAP), GAP + cols * (W + GAP), 3), BG, np.uint8)
for i, t in enumerate(tiles):
    r, c = divmod(i, cols)
    y, x = GAP + r * (H + GAP), GAP + c * (W + GAP)
    sheet[y : y + t.shape[0], x : x + W] = t
ok, buf = cv2.imencode(".jpg", sheet, [cv2.IMWRITE_JPEG_QUALITY, 88])
buf.tofile(out)
print(f"{len(tiles)} bìa · {sheet.shape[1]}×{sheet.shape[0]} · {out}")
