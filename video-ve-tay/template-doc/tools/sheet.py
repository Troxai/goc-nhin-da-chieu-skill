"""Puts images side by side, 4 per row, scaled to 400 px wide: python -I tools/sheet.py OUT.jpg IMG ..."""
import sys

import cv2
import numpy as np

out, files = sys.argv[1], sys.argv[2:]
W = 400
ims = []
for f in files:
    im = cv2.imread(f)
    h = int(im.shape[0] * W / im.shape[1])
    ims.append(cv2.resize(im, (W, h), interpolation=cv2.INTER_AREA))
H = max(i.shape[0] for i in ims)
ims = [np.vstack([i, np.full((H - i.shape[0], W, 3), 30, np.uint8)]) if i.shape[0] < H else i for i in ims]
while len(ims) % 4:
    ims.append(np.full((H, W, 3), 30, np.uint8))
rows = [np.hstack(ims[k : k + 4]) for k in range(0, len(ims), 4)]
cv2.imwrite(out, np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 85])
