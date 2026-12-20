"""Procedural drawing-paper texture for the whiteboard (no downloaded image).

Builds a height map (paper tooth + fibres), lights it from the top left, and
tints it warm off-white with faint mottling and a few specks.

usage: python -I make_paper.py OUT.jpg WIDTH HEIGHT
"""
import sys

import cv2
import numpy as np

out, W, H = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
rng = np.random.default_rng(20261216)


def field(cell):
    """Smooth random field with features about `cell` px wide, unit variance."""
    h, w = H // cell + 4, W // cell + 4
    small = rng.standard_normal((h, w)).astype(np.float32)
    big = cv2.resize(small, (w * cell, h * cell), interpolation=cv2.INTER_CUBIC)[:H, :W]
    big -= big.mean()
    return big / (big.std() + 1e-6)


# paper tooth
height = 0.50 * field(40) + 0.45 * field(10) + 0.35 * field(3)
fine = cv2.GaussianBlur(rng.standard_normal((H, W)).astype(np.float32), (0, 0), 0.7)
height += 0.30 * fine / fine.std()

# fibres: short thin curves, some raised, some sunk
fib = np.zeros((H, W), np.float32)
for _ in range(W * H // 2200):
    x, y = rng.uniform(-60, W + 60), rng.uniform(-60, H + 60)
    ang = rng.uniform(0, np.pi)
    length = rng.uniform(18, 110)
    bend = rng.normal(0, 0.018)
    s = np.linspace(0, length, 9)
    a = ang + bend * s
    pts = np.stack([x + np.cumsum(np.cos(a)) * length / 9, y + np.cumsum(np.sin(a)) * length / 9], 1)
    val = float(rng.choice([-1.0, 1.0]) * rng.uniform(0.35, 1.0))
    cv2.polylines(fib, [np.round(pts * 4).astype(np.int32)], False, val, 1, cv2.LINE_AA, shift=2)
fib = cv2.GaussianBlur(fib, (0, 0), 0.55)
height += 0.55 * fib

# light from the top left
gx = cv2.Sobel(height, cv2.CV_32F, 1, 0, ksize=3)
gy = cv2.Sobel(height, cv2.CV_32F, 0, 1, ksize=3)
lit = -(gx + gy) * 0.7071
lit /= lit.std() + 1e-6

mottle = 0.6 * field(260) + 0.4 * field(70)
lum = 1.0 + 0.016 * lit + 0.010 * mottle - 0.012 * np.clip(fib, 0, None)

base = np.array([231, 241, 247], np.float32)  # BGR of warm white (247, 241, 231)
img = base[None, None, :] * lum[..., None]

# a few specks and tiny dark fibres
spk = np.zeros((H, W), np.float32)
for _ in range(W * H // 60000):
    cx, cy = rng.uniform(0, W), rng.uniform(0, H)
    r = rng.uniform(0.6, 1.8)
    cv2.circle(spk, (int(cx * 4), int(cy * 4)), int(r * 4), float(rng.uniform(0.08, 0.22)), -1, cv2.LINE_AA, shift=2)
spk = cv2.GaussianBlur(spk, (0, 0), 0.6)
img *= (1.0 - spk)[..., None]

img = np.clip(img, 0, 255).astype(np.uint8)
cv2.imwrite(out, img, [cv2.IMWRITE_JPEG_QUALITY, 90])
print(out, img.shape, float(img.mean()))
