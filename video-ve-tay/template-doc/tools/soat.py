"""Review sheet of a finished video: for every cell, the frame when its first sentence ends and when its last
sentence ends (drawing done), then the last frame and the cover, 4 per row.

  python -I -X utf8 tools/soat.py v06 [--ra ../20-video] [--rong 300] [--ra-anh OUT.jpg]

Reads src/videos/<id>/voice.json for the timing and <ra>/<NN-slug>/ for the MP4 and the cover.
Default output: <SP_DIR or .tam>/soat/<id>.jpg
"""
import glob
import json
import os
import subprocess
import sys
import tempfile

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


out_root = os.path.abspath(opt("--ra", os.path.join("..", "20-video")))
W = int(opt("--rong", "300"))
vid = args[0]
sp = os.environ.get("SP_DIR") or ".tam"
out = opt("--ra-anh", os.path.join(sp, "soat", f"{vid}.jpg"))
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)

voice = json.load(open(os.path.join("src", "videos", vid, "voice.json"), encoding="utf-8"))
fps = voice["fps"]
folder = next(p for p in glob.glob(os.path.join(out_root, f"{int(vid[1:]):02d}-*")) if os.path.isdir(p))
mp4 = next(p for p in glob.glob(os.path.join(folder, "*.mp4")) if not p.endswith("-nhe.mp4"))
cover = next(iter(glob.glob(os.path.join(folder, "*-bia.jpg"))), None)
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp4], capture_output=True, text=True).stdout)

times = []
for sc in voice["scenes"]:
    sents = [s for s in voice["sentences"] if s["canh"] == sc["canh"]]
    times.append(sents[0]["end"] / fps + 0.1)
    times.append(min(sents[-1]["end"] / fps - 0.15, dur - 0.1))
times.append(dur - 0.08)

tmp = tempfile.mkdtemp()
ims = []
for i, t in enumerate(times):
    f = os.path.join(tmp, f"{i:02d}.jpg")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", mp4, "-frames:v", "1", "-q:v", "4", f], check=True)
    ims.append(cv2.imread(f))
if cover:
    ims.append(cv2.imread(cover))
ims = [cv2.resize(im, (W, int(im.shape[0] * W / im.shape[1])), interpolation=cv2.INTER_AREA) for im in ims]
H = max(i.shape[0] for i in ims)
ims = [np.vstack([i, np.full((H - i.shape[0], W, 3), 30, np.uint8)]) if i.shape[0] < H else i for i in ims]
while len(ims) % 4:
    ims.append(np.full((H, W, 3), 30, np.uint8))
cv2.imwrite(out, np.vstack([np.hstack(ims[k : k + 4]) for k in range(0, len(ims), 4)]), [cv2.IMWRITE_JPEG_QUALITY, 82])
print(f"{vid}: {len(times)} khung + bìa · {dur:.1f} s · {out}")
