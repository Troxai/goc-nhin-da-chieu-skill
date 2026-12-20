"""Contact sheet of frames from a video, each tile labelled with its frame number.

usage: python -I contact_sheet.py VIDEO OUT_PNG [--cot 3] [--rong 640] F1 F2 ...
       python -I contact_sheet.py VIDEO OUT_PNG --plan PLAN_JSON [--o C]
  --plan with --o C  frames of cell C taken from the plan's report: for every sentence the start of
                     its drawing (+12), the middle and the end, to see what the camera shows
  --plan alone       the end of every cell's drawing (+8) and the last frame of the video
Frame numbers are those of the composition (30 fps), also for a preview rendered with --scale.
"""
import argparse
import json
import os
import re
import subprocess
import sys
import tempfile

from PIL import Image, ImageDraw

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")
ap = argparse.ArgumentParser()
ap.add_argument("video")
ap.add_argument("out")
ap.add_argument("frames", nargs="*", type=int)
ap.add_argument("--cot", type=int, default=3)
ap.add_argument("--rong", type=int, default=640)
ap.add_argument("--plan")
ap.add_argument("--o")
args = ap.parse_args()

frames = list(args.frames)
if args.plan:
    P = json.load(open(args.plan, encoding="utf-8"))
    groups = []
    for line in P["report"]:
        m = re.match(r"(\S+) (\S+)\s+câu \d+\s+vẽ (\d+)→(\d+)", line)
        if m:
            groups.append((m.group(1), int(m.group(3)), int(m.group(4))))
    if args.o:
        for c, s, e in groups:
            if c == args.o:
                frames += [s + 12, (s + e) // 2, e]
        if not frames:
            sys.exit(f"không có ô {args.o} trong báo cáo của plan")
    else:
        last = {}
        for c, s, e in groups:
            last[c] = e
        frames += [e + 8 for e in last.values()] + [P["duration"] - 1]
if not frames:
    sys.exit("chưa có khung nào: ghi số khung, hoặc dùng --plan")
frames = sorted(set(frames))

tmp = tempfile.mkdtemp()
sel = "+".join(f"eq(n\\,{f})" for f in frames)
subprocess.run(["ffmpeg", "-v", "error", "-i", args.video, "-vf", f"select='{sel}'", "-vsync", "0",
                os.path.join(tmp, "f%04d.png")], check=True)
ims = [Image.open(os.path.join(tmp, f)).convert("RGB") for f in sorted(os.listdir(tmp))]
if len(ims) < len(frames):
    print(f"chỉ lấy được {len(ims)}/{len(frames)} khung (khung vượt quá độ dài video?)")
tw = args.rong
th = round(ims[0].size[1] * tw / ims[0].size[0])
rows = (len(ims) + args.cot - 1) // args.cot
sheet = Image.new("RGB", (args.cot * tw, rows * th), "white")
d = ImageDraw.Draw(sheet)
for i, (im, f) in enumerate(zip(ims, frames)):
    x, y = (i % args.cot) * tw, (i // args.cot) * th
    sheet.paste(im.resize((tw, th), Image.LANCZOS), (x, y))
    d.rectangle([x, y, x + 46, y + 16], fill="black")
    d.text((x + 4, y + 2), str(f), fill="yellow")
sheet.save(args.out)
for f in os.listdir(tmp):
    os.remove(os.path.join(tmp, f))
os.rmdir(tmp)
print(args.out, sheet.size, len(ims), "khung:", " ".join(map(str, frames)))
