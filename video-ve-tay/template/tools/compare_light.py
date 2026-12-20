"""Compares a re-encoded copy with the master: SSIM on some frames and a side-by-side crop sheet.

By default 5 frames spread over the video; add the frames where the camera moves fastest (printed by
tools/cam-speed.ts), where a low bitrate shows first.

usage: python -I compare_light.py MASTER LIGHT OUT_PNG [--khung 1962,3920]
"""
import argparse
import sys

import cv2
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")
ap = argparse.ArgumentParser()
ap.add_argument("master")
ap.add_argument("light")
ap.add_argument("out")
ap.add_argument("--khung", default="")
args = ap.parse_args()

n = int(cv2.VideoCapture(args.master).get(cv2.CAP_PROP_FRAME_COUNT))
frames = [round(n * p) for p in (0.07, 0.3, 0.52, 0.75, 0.97)]
frames += [int(f) for f in args.khung.split(",") if f.strip()]


def ssim(a, b):
    a = a.astype(np.float64)
    b = b.astype(np.float64)
    C1, C2 = (0.01 * 255) ** 2, (0.03 * 255) ** 2

    def blur(x):
        return cv2.GaussianBlur(x, (11, 11), 1.5)

    ma, mb = blur(a), blur(b)
    va, vb, cov = blur(a * a) - ma * ma, blur(b * b) - mb * mb, blur(a * b) - ma * mb
    return float((((2 * ma * mb + C1) * (2 * cov + C2)) / ((ma * ma + mb * mb + C1) * (va + vb + C2))).mean())


def grab(path, f):
    cap = cv2.VideoCapture(path)
    cap.set(cv2.CAP_PROP_POS_FRAMES, f)
    ok, im = cap.read()
    assert ok, (path, f)
    return im


rows = []
for f in frames:
    a, b = grab(args.master, f), grab(args.light, f)
    if b.shape != a.shape:
        b = cv2.resize(b, (a.shape[1], a.shape[0]), interpolation=cv2.INTER_CUBIC)
    s = ssim(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), cv2.cvtColor(b, cv2.COLOR_BGR2GRAY))
    print(f"khung {f}: SSIM {s:.4f}")
    # a 480x270 crop around the most detailed area (strongest edges)
    g = cv2.Laplacian(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), cv2.CV_32F)
    e = cv2.blur(np.abs(g), (241, 241))
    y, x = np.unravel_index(np.argmax(e[135:-135, 240:-240]), e[135:-135, 240:-240].shape)
    y, x = y + 135, x + 240
    ca, cb = a[y - 135 : y + 135, x - 240 : x + 240], b[y - 135 : y + 135, x - 240 : x + 240]
    row = np.hstack([ca, np.full((270, 6, 3), 255, np.uint8), cb])
    cv2.putText(row, f"{f}  goc | nhe  SSIM {s:.3f}", (8, 22), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 220), 2)
    rows.append(row)
cv2.imwrite(args.out, np.vstack(rows))
