#!/usr/bin/env python3
"""Composite LinKipiT-style frosted-glass pill callouts with EXACT 3D-projected leader lines,
'CƠ CHẾ 3D' badge, and brisk 3-4 word Vietnamese captions onto rendered Blender frames,
then stitch Thanh Binh voiceover + subtle music into MP4.
"""
import glob
import json
import os
import subprocess
import sys
from PIL import Image, ImageDraw, ImageFont

frames_dir, out_mp4 = sys.argv[1], sys.argv[2]
os.makedirs(os.path.dirname(os.path.abspath(out_mp4)), exist_ok=True)

FPS = 15
GAP = 0.25
script = json.load(open("blender-3d/ep01_dong_co/script.json", encoding="utf-8"))
timing = json.load(open("blender-3d/ep01_dong_co/voice/timing.json", encoding="utf-8"))["lines"]
dur_map = {x["id"]: x["dur"] for x in timing}

targets_path = os.path.join(frames_dir, "targets.json")
targets = json.load(open(targets_path, encoding="utf-8")) if os.path.exists(targets_path) else {}

FONT_BOLD = "/usr/share/fonts/truetype/noto/NotoSans-Black.ttf"
if not os.path.exists(FONT_BOLD):
    FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

def font(size):
    return ImageFont.truetype(FONT_BOLD, size)

timeline = []
cur_t = 0.0
audio_inputs = []
for line in script["lines"]:
    lid = line["id"]
    dur = dur_map[lid]
    s_f = int(round(cur_t * FPS)) + 1
    e_f = int(round((cur_t + dur + GAP) * FPS))
    words = line["text_display"].split()
    chunks = [" ".join(words[i:i + 4]) for i in range(0, len(words), 4)]
    timeline.append({
        "id": lid,
        "s_f": s_f,
        "e_f": e_f,
        "pill": line["pill"],
        "color": tuple(line["pill_color"]),
        "chunks": chunks,
    })
    audio_inputs.append((lid, cur_t, f"blender-3d/ep01_dong_co/voice/{lid}.wav"))
    cur_t += dur + GAP

frames = sorted(glob.glob(os.path.join(frames_dir, "frame_*.png")))
print(f"Compositing CƠ CHẾ 3D HUD onto {len(frames)} frames...")

for idx, fp in enumerate(frames, start=1):
    im = Image.open(fp).convert("RGBA")
    W, H = im.size
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)

    # Top-left clean channel badge: CƠ CHẾ 3D
    bf = font(20)
    btxt = "CƠ CHẾ 3D"
    bb = d.textbbox((0, 0), btxt, font=bf)
    bw, bh = bb[2] - bb[0], bb[3] - bb[1]
    d.rounded_rectangle((22, 28, 22 + bw + 44, 28 + bh + 22), radius=18,
                        fill=(18, 22, 28, 215), outline=(245, 196, 61, 235), width=2)
    d.ellipse((34, 28 + (bh + 22) // 2 - 5, 44, 28 + (bh + 22) // 2 + 5), fill=(245, 196, 61, 255))
    d.text((52, 38 - bb[1]), btxt, font=bf, fill=(250, 248, 242, 255))

    active = None
    for b in timeline:
        if b["s_f"] <= idx <= b["e_f"]:
            active = b
            break
    if active:
        pf = font(20)
        pb = d.textbbox((0, 0), active["pill"], font=pf)
        pw, ph = pb[2] - pb[0], pb[3] - pb[1]
        px = (W - pw - 48) // 2
        py = 118
        d.rounded_rectangle((px, py, px + pw + 48, py + ph + 22),
                            radius=20, fill=(250, 251, 254, 232), outline=(255, 255, 255, 255), width=2)
        d.ellipse((px + 14, py + (ph + 22) // 2 - 6, px + 26, py + (ph + 22) // 2 + 6), fill=(*active["color"], 255))
        d.text((px + 34, py + 10 - pb[1]), active["pill"], font=pf, fill=(18, 20, 24, 255))

        # Exact 3D-projected leader line from pill bottom to the actual 3D part
        tx_3d, ty_3d = targets.get(str(idx), [W // 2, py + ph + 110])
        sx, sy = W // 2, py + ph + 22
        d.line([(sx, sy), (tx_3d, ty_3d)], fill=(255, 255, 255, 230), width=2)
        d.ellipse((tx_3d - 6, ty_3d - 6, tx_3d + 6, ty_3d + 6),
                  fill=(*active["color"], 255), outline=(255, 255, 255, 255), width=2)

        # Brisk 3-4 word bottom subtitle
        frac = (idx - active["s_f"]) / max(1, (active["e_f"] - active["s_f"]))
        ci = min(len(active["chunks"]) - 1, int(frac * len(active["chunks"])))
        sub = active["chunks"][ci]
        sf = font(27)
        sb = d.textbbox((0, 0), sub, font=sf)
        tx = (W - (sb[2] - sb[0])) // 2
        ty = H - 180
        d.text((tx, ty), sub, font=sf, fill=(255, 232, 82, 255) if ci % 2 == 1 else (255, 255, 255, 255),
               stroke_width=4, stroke_fill=(12, 14, 18, 245))

    im = Image.alpha_composite(im, ov).convert("RGB")
    im.save(fp)

cmd = ["ffmpeg", "-y", "-framerate", str(FPS), "-i", os.path.join(frames_dir, "frame_%04d.png")]
filter_parts = []
mix_labels = []
for i, (_lid, start_s, wav_p) in enumerate(audio_inputs, start=1):
    cmd += ["-i", wav_p]
    ms = int(round(start_s * 1000))
    filter_parts.append(f"[{i}:a]adelay={ms}|{ms},volume=1.15[a{i}]")
    mix_labels.append(f"[a{i}]")

voice_labels = [f"[a{i}]" for i in range(1, len(audio_inputs) + 1)]
voice_mix = f"{''.join(voice_labels)}amix=inputs={len(voice_labels)}:duration=longest:normalize=0[avoice]"
music = "social-video/assets/template/public/board-music.m4a"
if os.path.exists(music):
    mi = len(audio_inputs) + 1
    cmd += ["-stream_loop", "-1", "-i", music]
    filter_parts.append(f"[{mi}:a]volume=0.14[am]")
    amix = f"{voice_mix};[avoice][am]amix=inputs=2:duration=first:normalize=0[aout]"
else:
    amix = f"{voice_mix};[avoice]anull[aout]"
cmd += [
    "-filter_complex", ";".join(filter_parts + [amix]),
    "-map", "0:v", "-map", "[aout]",
    "-c:v", "libx264", "-preset", "fast", "-crf", "22", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart",
    out_mp4,
]
print("Running FFmpeg:", " ".join(cmd))
subprocess.check_call(cmd)
print("Done:", out_mp4)
