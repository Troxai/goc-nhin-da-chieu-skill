#!/usr/bin/env python3
"""Composite LinKipiT-style frosted-glass pill callouts, GNDC brand header, and Vietnamese captions
onto rendered Blender PNG frames, then encode H.264 +faststart MP4 with board-music.m4a.
Usage: overlay_hud.py <frames_dir> <out_mp4>
"""
import os, sys, glob, subprocess
from PIL import Image, ImageDraw, ImageFont

frames_dir, out_mp4 = sys.argv[1], sys.argv[2]
os.makedirs(os.path.dirname(os.path.abspath(out_mp4)), exist_ok=True)

FONT_BOLD = "/usr/share/fonts/truetype/noto/NotoSans-Black.ttf"
if not os.path.exists(FONT_BOLD):
    FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

def font(size):
    return ImageFont.truetype(FONT_BOLD, size)

icon_p = "social-video/assets/template/public/brand/logo-icon-dark.png"
word_p = "social-video/assets/template/public/brand/logo-wordline-dark.png"
icon = Image.open(icon_p).convert("RGBA") if os.path.exists(icon_p) else None
word = Image.open(word_p).convert("RGBA") if os.path.exists(word_p) else None
if icon:
    icon.thumbnail((46, 46), Image.LANCZOS)
if word:
    word.thumbnail((220, 22), Image.LANCZOS)

# Timed callouts + bottom subtitles (240 frames @ 24fps = 10.0s)
BEATS = [
    (1,   72,  "VN-INDEX GIẢM 4 THÁNG LIÊN TIẾP", (214, 54, 43),  "Cổ phiếu đỏ lửa",     "4 tháng liên tiếp"),
    (73,  156, "THANH KHOẢN BỐC HƠI -61%",        (242, 138, 30), "Thanh khoản cạn dần", "mất hơn 60% từ đỉnh"),
    (157, 240, "DÒNG TIỀN CHẢY VỀ TIỀN GỬI",      (60, 201, 140), "Lãi suất tăng cao",   "hút dòng tiền về ngân hàng"),
]

frames = sorted(glob.glob(os.path.join(frames_dir, "frame_*.png")))
print(f"Compositing HUD onto {len(frames)} frames...")

for idx, fp in enumerate(frames, start=1):
    im = Image.open(fp).convert("RGBA")
    W, H = im.size
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)

    # Top-left brand pill
    if icon and word:
        d.rounded_rectangle((28, 34, 28 + icon.width + word.width + 36, 34 + icon.height + 16),
                            radius=28, fill=(18, 17, 16, 200), outline=(239, 226, 196, 90), width=2)
        im.alpha_composite(ov)
        im.alpha_composite(icon, (40, 42))
        im.alpha_composite(word, (40 + icon.width + 12, 42 + (icon.height - word.height) // 2))
        ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)

    # Top-right badge
    tag_f = font(18)
    tag_txt = "BLENDER 3D · DEMO"
    tb = d.textbbox((0, 0), tag_txt, font=tag_f)
    tw = tb[2] - tb[0]
    d.rounded_rectangle((W - tw - 54, 42, W - 26, 80), radius=19, fill=(18, 17, 16, 190), outline=(242, 138, 30, 190), width=2)
    d.text((W - tw - 40, 50), tag_txt, font=tag_f, fill=(246, 203, 120, 255))

    # Active beat frosted-glass callout pill + bottom caption
    for a, b, pill_txt, dot_col, sub_w, sub_y in BEATS:
        if a <= idx <= b:
            # Frosted-glass pill callout (LinKipiT style)
            pf = font(26)
            pb = d.textbbox((0, 0), pill_txt, font=pf)
            pw, ph = pb[2] - pb[0], pb[3] - pb[1]
            px = (W - pw - 58) // 2
            py = 190
            d.rounded_rectangle((px, py, px + pw + 58, py + ph + 28),
                                radius=26, fill=(245, 247, 250, 215), outline=(255, 255, 255, 240), width=3)
            # Colored indicator dot
            d.ellipse((px + 18, py + (ph + 28) // 2 - 8, px + 34, py + (ph + 28) // 2 + 8), fill=(*dot_col, 255))
            d.text((px + 44, py + 12 - pb[1]), pill_txt, font=pf, fill=(20, 22, 26, 255))
            # Crisp thin white leader line down to 3D mechanism
            d.line([(W // 2, py + ph + 28), (W // 2, py + ph + 105)], fill=(255, 255, 255, 210), width=3)
            d.ellipse((W // 2 - 6, py + ph + 99, W // 2 + 6, py + ph + 111), fill=(*dot_col, 255), outline=(255, 255, 255, 255), width=2)

            # Bottom subtitle (white + yellow keyword highlight)
            sf = font(34)
            s1b = d.textbbox((0, 0), sub_w, font=sf)
            s2b = d.textbbox((0, 0), sub_y, font=sf)
            y1 = H - 235
            y2 = y1 + (s1b[3] - s1b[1]) + 18
            for txt_line, yy, col in [(sub_w, y1, (255, 255, 255, 255)), (sub_y, y2, (248, 206, 62, 255))]:
                bb = d.textbbox((0, 0), txt_line, font=sf)
                tx = (W - (bb[2] - bb[0])) // 2
                d.text((tx, yy), txt_line, font=sf, fill=col, stroke_width=4, stroke_fill=(10, 12, 16, 240))
            break

    im = Image.alpha_composite(im, ov).convert("RGB")
    im.save(fp)

# Encode to H.264 +faststart MP4 with board-music.m4a
music = "social-video/assets/template/public/board-music.m4a"
cmd = [
    "ffmpeg", "-y",
    "-framerate", "24",
    "-i", os.path.join(frames_dir, "frame_%04d.png"),
]
if os.path.exists(music):
    cmd += ["-stream_loop", "-1", "-i", music, "-shortest", "-map", "0:v:0", "-map", "1:a:0", "-af", "volume=0.45"]
cmd += [
    "-c:v", "libx264", "-preset", "fast", "-crf", "20",
    "-pix_fmt", "yuv420p", "-movflags", "+faststart",
    "-c:a", "aac", "-b:a", "128k",
    out_mp4,
]
subprocess.run(cmd, check=True)
print("Encoded:", out_mp4, os.path.getsize(out_mp4))
