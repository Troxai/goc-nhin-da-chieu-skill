"""Checks a rendered MP4: streams, the finished drawing of every cell, loudness and A/V alignment.

Writes into OUT_DIR one full-size JPG per cell, taken just after the cell's drawing ends (look at
them for cut-off or unreadable text), and prints the loudness, true peak and the offset of the sound
against the mix that went into the render (it should be 0 ms).

usage: python -I check_video.py VIDEO MIX_WAV OUT_DIR [--plan PLAN_JSON]
"""
import argparse
import json
import os
import re
import subprocess
import sys
import wave

import cv2
import numpy as np
from scipy.signal import lfilter, resample_poly

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")
ap = argparse.ArgumentParser()
ap.add_argument("video")
ap.add_argument("mix")
ap.add_argument("out")
ap.add_argument("--plan")
args = ap.parse_args()
os.makedirs(args.out, exist_ok=True)
SR = 48000

info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", args.video],
                                 capture_output=True, text=True, check=True).stdout)
n_frames = 0
for s in info["streams"]:
    if s["codec_type"] == "video":
        n_frames = int(s.get("nb_frames", 0))
        print(f"hình: {s['codec_name']} {s['width']}x{s['height']} {s['r_frame_rate']} khung {n_frames}")
    else:
        print(f"tiếng: {s['codec_name']} {s['sample_rate']} Hz {s['channels']} kênh {int(s.get('bit_rate', 0)) // 1000} kbps")
fmt = info["format"]
print(f"dài {float(fmt['duration']):.2f} s, {int(fmt['size']) / 1e6:.1f} MB, {int(fmt['bit_rate']) / 1e6:.2f} Mbps")

# the finished drawing of every cell
shots = {}
if args.plan:
    P = json.load(open(args.plan, encoding="utf-8"))
    for line in P["report"]:
        m = re.match(r"(\S+) (\S+)\s+câu \d+\s+vẽ (\d+)→(\d+)", line)
        if m:
            shots[f"o_{m.group(1)}"] = int(m.group(4)) + 8
    shots["toan_canh"] = P["duration"] - 1
else:
    shots = {f"khung_{round(n_frames * p)}": round(n_frames * p) for p in (0.15, 0.35, 0.55, 0.75, 0.95)}
cap = cv2.VideoCapture(args.video)
for name, f in shots.items():
    cap.set(cv2.CAP_PROP_POS_FRAMES, min(f, max(0, n_frames - 1)))
    ok, im = cap.read()
    if ok:
        cv2.imwrite(os.path.join(args.out, f"{name}_{f}.jpg"), im, [cv2.IMWRITE_JPEG_QUALITY, 90])
print("ảnh kiểm:", ", ".join(f"{k} ({v})" for k, v in shots.items()))

# sound: decode, loudness, true peak, alignment against the mix that went in
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", args.video, "-vn", "-ac", "2", "-ar", str(SR), "-f", "s16le", "-"],
                     capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.int16).astype(np.float64).reshape(-1, 2) / 32768
with wave.open(args.mix) as w:
    m = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64)
    m = (m.reshape(-1, 2) if w.getnchannels() == 2 else np.stack([m, m], 1)) / 32768

K1 = ([1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585])
K2 = ([1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621])


def lufs(x):
    y = lfilter(*K2, lfilter(*K1, x, axis=0), axis=0)
    p = np.square(y).sum(1)
    c = np.concatenate([[0], np.cumsum(p)])
    blk, hop = int(0.4 * SR), int(0.1 * SR)
    st = np.arange(0, len(p) - blk, hop)
    z = (c[st + blk] - c[st]) / blk
    z = z[-0.691 + 10 * np.log10(z + 1e-12) > -70]
    rel = -0.691 + 10 * np.log10(z.mean()) - 10
    z = z[-0.691 + 10 * np.log10(z) > rel]
    return -0.691 + 10 * np.log10(z.mean())


tp = 20 * np.log10(max(np.abs(resample_poly(a[:, c], 4, 1)).max() for c in range(2)))
print(f"tiếng trong video: {len(a) / SR:.2f} s, {lufs(a):.2f} LUFS, đỉnh thật {tp:.2f} dBTP (bản trộn gốc {lufs(m):.2f} LUFS)")


def env(x):
    x = np.abs(x.mean(1))[: 30 * SR]
    return x[: len(x) // 480 * 480].reshape(-1, 480).mean(1)


# offset by cross-correlating 10 ms envelopes over the first 30 s
ea, em = env(a), env(m)
n = min(len(ea), len(em))
ea, em = ea[:n] - ea[:n].mean(), em[:n] - em[:n].mean()
lags = range(-50, 51)
cc = [np.dot(ea[max(0, k) : n + min(0, k)], em[max(0, -k) : n - max(0, k)]) for k in lags]
best = list(lags)[int(np.argmax(cc))]
print(f"lệch tiếng so với bản trộn: {best * 10} ms (dương là tiếng trong video đến muộn)")
