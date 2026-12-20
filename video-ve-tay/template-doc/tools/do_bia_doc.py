"""Measures one vertical cover with the editpro-ai-thumbnail checker (do_bia.py):

  python -I -X utf8 tools/do_bia_doc.py v01 BIA.png NEN.png [--json]

BIA.png is the cover, NEN.png the same cover rendered with anChu (no title ink). The title lines are found
from the difference of the two, the cap height from the title size the cover uses (coverSize in
VideoDoc.tsx), the words from script.json. Prints the checker's report; exit code as do_bia.py.
"""
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image

vid, bia, nen = sys.argv[1:4]
extra = sys.argv[4:]
sc = json.load(open(os.path.join("src", "videos", vid, "script.json"), encoding="utf-8"))
lines = [l.upper() for l in sc["bia"]]
n = max(len(l.replace("*", "")) for l in lines)
size = max(96, min(150, int(1000 // (0.86 * n))))
cap = round(0.70 * size)  # Montserrat caps are 0.70 em tall

a = np.asarray(Image.open(bia).convert("RGB")).astype(np.int16)
b = np.asarray(Image.open(nen).convert("RGB")).astype(np.int16)
ink = np.abs(a - b).sum(axis=2) > 90
rows = np.where(ink.sum(axis=1) > 3)[0]
bands = []
for r in rows:
    if bands and r - bands[-1][1] <= 6:
        bands[-1][1] = r
    else:
        bands.append([r, r])
boxes = []
for y0, y1 in bands:
    if y1 - y0 < 20:
        continue
    cols = np.where(ink[y0 : y1 + 1].any(axis=0))[0]
    x0, x1 = int(cols[0]), int(cols[-1])
    px = a[y0 : y1 + 1, x0 : x1 + 1][ink[y0 : y1 + 1, x0 : x1 + 1]]
    # the colour most of the line is written in (cream or gold)
    q = (px // 32) * 32 + 16
    vals, cnt = np.unique(q, axis=0, return_counts=True)
    c = vals[cnt.argmax()]
    boxes.append((x0, int(y0), x1 - x0 + 1, int(y1 - y0 + 1), "#%02X%02X%02X" % tuple(int(v) for v in c)))

tit = "\n".join(l.replace("*", "[[", 1).replace("*", "]]", 1) if l.count("*") >= 2 else l for l in lines)
text = " ".join(s["text"].replace("*", "") for s in sc["sentences"]) + " " + sc["tieu_de"].replace("*", "")
tmp = os.path.join(os.environ.get("TEMP", "."), f"noi-dung-{vid}.txt")
open(tmp, "w", encoding="utf-8").write(text)
font = os.path.abspath(os.path.join("public", "fonts", "Montserrat-Black.ttf"))
checker = os.path.join(os.path.expanduser("~"), ".claude", "skills", "editpro-ai-thumbnail", "scripts", "do_bia.py")
cmd = [sys.executable, "-I", "-X", "utf8", checker, bia, "--nen", nen, "--chu-hoa", str(cap), "--font", font, "--tit", tit,
       "--chu", f"VŨ TRỌNG KHẢI {sc['nhom']}", "--noi-dung", tmp, "--loai-anh", "khong-co"]
for p in ("tiktok", "facebook-reels", "youtube-shorts"):
    cmd += ["--nen-tang", p]
for x, y, w, h, c in boxes:
    cmd += ["--dong", f"{x},{y},{w},{h},{c}"]
for f in sc.get("bia_nguon", []):
    cmd += ["--du-kien", f]
print(f"tít {tit!r} · cỡ {size}px, chữ hoa {cap}px · {len(boxes)} dòng mực: {[bx[:4] for bx in boxes]}")
r = subprocess.run(cmd + extra)
sys.exit(r.returncode)
