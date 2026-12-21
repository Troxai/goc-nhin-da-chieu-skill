#!/usr/bin/env python3
"""Render crisp Vietnamese thumbnails (9:16 and 3:4) matching Goc Nhin Da Chieu editorial board style.
Usage: make_episode_thumbs.py hero_cutout.png hero_raw.jpg out_dir "LINE1|LINE2" "BADGE" [eyebrow]
Outputs:
  out_dir/thumbnail.jpg            (1080x1920 JPEG)
  out_dir/thumbnail_tiktok_3x4.jpg (1080x1440 JPEG)
"""
import os, sys, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

cut_path, bg_path, out_dir, title_str, badge_str = sys.argv[1:6]
eyebrow = sys.argv[6] if len(sys.argv) > 6 else "HẠ TẦNG · 20/12/2026"
os.makedirs(out_dir, exist_ok=True)

FONT_CANDIDATES = [
    "/usr/share/fonts/truetype/noto/NotoSans-Black.ttf",
    "/usr/share/fonts/truetype/noto/NotoSans-ExtraBold.ttf",
    "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
]
def pick_font(size):
    for fp in FONT_CANDIDATES:
        if os.path.exists(fp):
            return ImageFont.truetype(fp, size)
    return ImageFont.load_default()

def fit_font(draw, text, max_w, max_size, min_size=36):
    s = max_size
    while s > min_size:
        f = pick_font(s)
        bb = draw.textbbox((0, 0), text, font=f)
        if bb[2] - bb[0] <= max_w:
            return f
        s -= 4
    return pick_font(min_size)

def make_bg(W, H):
    base = Image.new("RGBA", (W, H), (22, 20, 18, 255))
    if bg_path and os.path.exists(bg_path):
        src = Image.open(bg_path).convert("RGB")
        # Cover crop
        sr = src.width / src.height
        tr = W / H
        if sr > tr:
            nw = int(src.height * tr)
            x0 = (src.width - nw) // 2
            src = src.crop((x0, 0, x0 + nw, src.height))
        else:
            nh = int(src.width / tr)
            y0 = (src.height - nh) // 2
            src = src.crop((0, y0, src.width, y0 + nh))
        src = src.resize((W, H), Image.LANCZOS)
        src = ImageEnhance.Color(src).enhance(0.18)
        src = ImageEnhance.Brightness(src).enhance(0.32)
        src = src.filter(ImageFilter.GaussianBlur(10))
        base = Image.alpha_composite(base, src.convert("RGBA"))

    # Editorial dark gradient top + bottom + warm amber radial glow in middle
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    for y in range(H):
        t = y / H
        if t < 0.42:
            a = int(195 * (1 - t / 0.42 * 0.45))
        elif t > 0.72:
            a = int(120 + 115 * ((t - 0.72) / 0.28))
        else:
            a = 70
        od.line([(0, y), (W, y)], fill=(16, 14, 12, a))
    # Subtle contour wave lines
    for i in range(0, H, 72):
        pts = []
        for x in range(0, W + 40, 40):
            yy = i + 20 * math.sin(x / 180 + i * 0.02)
            pts.append((x, yy))
        od.line(pts, fill=(239, 226, 196, 18), width=2)
    base = Image.alpha_composite(base, overlay)

    # Warm spotlight behind hero cutout
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    cy = int(H * 0.62)
    for r in range(520, 40, -24):
        alpha = int(18 * (1 - r / 520))
        gd.ellipse((W // 2 - r, cy - int(r * 0.72), W // 2 + r, cy + int(r * 0.72)), fill=(242, 138, 30, alpha))
    return Image.alpha_composite(base, glow)

def render_one(W, H, out_path, is_tiktok=False):
    im = make_bg(W, H)
    d = ImageDraw.Draw(im)

    # Brand header logo (official dark-board variant)
    icon_p = "social-video/assets/template/public/brand/logo-icon-dark.png"
    word_p = "social-video/assets/template/public/brand/logo-wordline-dark.png"
    top_y = 66 if not is_tiktok else 54
    if os.path.exists(icon_p) and os.path.exists(word_p):
        icon = Image.open(icon_p).convert("RGBA")
        word = Image.open(word_p).convert("RGBA")
        icon.thumbnail((90, 90), Image.LANCZOS)
        word.thumbnail((420, 42), Image.LANCZOS)
        total_lw = icon.width + 18 + word.width
        lx = (W - total_lw) // 2
        im.alpha_composite(icon, (lx, top_y))
        im.alpha_composite(word, (lx + icon.width + 18, top_y + (icon.height - word.height) // 2))
        eyebrow_y = top_y + icon.height + 28
    else:
        eyebrow_y = top_y + 20

    # Eyebrow pill (alpha-composited translucent dark pill for crisp gold contrast)
    ef = fit_font(d, eyebrow, W - 160, 36, 26)
    eb = d.textbbox((0, 0), eyebrow, font=ef)
    ew = eb[2] - eb[0]
    eh = eb[3] - eb[1]
    ex = (W - ew) // 2
    pill_ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    pd = ImageDraw.Draw(pill_ov)
    pd.rounded_rectangle((ex - 28, eyebrow_y, ex + ew + 28, eyebrow_y + eh + 24), radius=10,
                         fill=(32, 24, 16, 215), outline=(242, 138, 30, 210), width=3)
    im = Image.alpha_composite(im, pill_ov)
    d = ImageDraw.Draw(im)
    d.text((ex, eyebrow_y + 12 - eb[1]), eyebrow, font=ef, fill="#f6cb78")

    # Hero cutout (sepia warm editorial finish) in lower half
    if cut_path and os.path.exists(cut_path):
        c = Image.open(cut_path).convert("RGBA")
        # Convert RGB channels to warm sepia while keeping alpha
        alpha = c.split()[3]
        gray = c.convert("L")
        gray = ImageEnhance.Contrast(gray).enhance(1.18)
        gray = ImageEnhance.Brightness(gray).enhance(1.04)
        sep_r = gray.point(lambda p: min(255, int(p * 1.08 + 14)))
        sep_g = gray.point(lambda p: min(255, int(p * 0.94 + 6)))
        sep_b = gray.point(lambda p: min(255, int(p * 0.72)))
        c = Image.merge("RGBA", (sep_r, sep_g, sep_b, alpha))
        max_cw = int(W * 0.92)
        max_ch = int(H * (0.42 if not is_tiktok else 0.44))
        c.thumbnail((max_cw, max_ch), Image.LANCZOS)
        # Drop shadow behind cutout
        sh_a = c.split()[3].filter(ImageFilter.GaussianBlur(18))
        sh = Image.new("RGBA", c.size, (0, 0, 0, 180))
        sh.putalpha(sh_a)
        cx = (W - c.width) // 2
        cy = int(H * (0.55 if not is_tiktok else 0.56))
        im.alpha_composite(sh, (cx, cy + 16))
        im.alpha_composite(c, (cx, cy))

    # Big headline lines in upper half (never overlapping bottom UI)
    lines = title_str.split("|")
    y = eyebrow_y + eh + (52 if not is_tiktok else 42)
    colors = ["#f2a922", "#efe2c4", "#f28a1e"]
    max_sizes = [148, 138, 108] if not is_tiktok else [136, 128, 98]
    for i, ln in enumerate(lines):
        f = fit_font(d, ln, W - 96, max_sizes[min(i, len(max_sizes) - 1)], 54)
        bb = d.textbbox((0, 0), ln, font=f)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        tx = (W - tw) // 2
        # Soft dark stroke/shadow for high legibility
        d.text((tx + 6, y + 8), ln, font=f, fill=(0, 0, 0, 210))
        d.text((tx, y), ln, font=f, fill=colors[i % len(colors)], stroke_width=3, stroke_fill=(14, 12, 10))
        y += th + 30

    # Red accent badge
    bf = fit_font(d, badge_str, W - 140, 56 if not is_tiktok else 50, 32)
    bb = d.textbbox((0, 0), badge_str, font=bf)
    bw, bh = bb[2] - bb[0], bb[3] - bb[1]
    bx = (W - bw) // 2
    by = y + 18
    pad_x, pad_y = 34, 18
    d.rounded_rectangle((bx - pad_x + 4, by + 8, bx + bw + pad_x + 4, by + bh + pad_y * 2 + 8), radius=14, fill=(0, 0, 0, 140))
    d.rounded_rectangle((bx - pad_x, by, bx + bw + pad_x, by + bh + pad_y * 2), radius=14, fill="#d6362b")
    d.text((bx, by + pad_y - bb[1]), badge_str, font=bf, fill="#ffffff")

    # Small corner accent bars (editorial frame)
    m = 34
    clen = 44
    col = (242, 138, 30, 190)
    for sx, sy in [(m, m), (W - m, m), (m, H - m), (W - m, H - m)]:
        dx = clen if sx == m else -clen
        dy = clen if sy == m else -clen
        d.line([(sx, sy), (sx + dx, sy)], fill=col, width=4)
        d.line([(sx, sy), (sx, sy + dy)], fill=col, width=4)

    im.convert("RGB").save(out_path, "JPEG", quality=92, optimize=True)
    print(f"Saved {out_path} ({W}x{H}, {os.path.getsize(out_path)//1024} KB)")

render_one(1080, 1920, os.path.join(out_dir, "thumbnail.jpg"), is_tiktok=False)
render_one(1080, 1440, os.path.join(out_dir, "thumbnail_tiktok_3x4.jpg"), is_tiktok=True)
