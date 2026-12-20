"""Writes the posting kit of each vertical video from the "seo" block of its script.json:

  python -I -X utf8 tools/dang_bai.py v01 v02 ... [--ra ../20-video]

For every video: <ra>/<NN-slug>/dang-bai.md (caption, hashtags and tags for Facebook Reels, YouTube Shorts,
TikTok, ready to copy) and dang-bai.json. Then <ra>/DANH-SACH.md and <ra>/dang-bai.csv for all videos found.

script.json "seo": {
  "tu_khoa": "main keyword, said in the first line everywhere",
  "tu_khoa_phu": ["related searches", ...],
  "tieu_de": "headline, keyword first (<= 70 characters)",
  "mo_ta": "one or two sentences: what the viewer learns",
  "y": ["point 1", "point 2", ...],
  "hashtag": ["#TopicTag", ...]   3 or 4, the channel tags are added here
}
"""
import csv
import json
import os
import re
import sys
import unicodedata

CHANNEL = "Vũ Trọng Khải"
CTA = "Lưu lại video để dùng khi cần và follow kênh Vũ Trọng Khải để xem thêm kiến thức nhà đất."
BASE_TAGS = ["#VuTrongKhai", "#BatDongSan"]
NHOM_TAG = {
    "PHÁP LÝ": "#PhapLyNhaDat",
    "TIỀN": "#ThueNhaDat",
    "CẢNH BÁO": "#CanhBaoBDS",
    "HƯỚNG DẪN": "#KinhNghiemMuaNha",
    "KIẾN THỨC": "#KienThucBDS",
}
NOTE_AI = "Giọng đọc tạo bằng AI: TikTok bật nhãn \"Nội dung do AI tạo\", Facebook bật \"Thông tin AI\" nếu được hỏi. YouTube chỉ bắt buộc khai báo khi nội dung giả người hoặc cảnh thật, video vẽ minh hoạ này không thuộc diện đó."


def plain(s):
    s = s.replace("đ", "d").replace("Đ", "D")
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


def strip_marks(s):
    return s.replace("*", "")


def uniq(xs):
    seen, out = set(), []
    for x in xs:
        k = x.lower()
        if k not in seen:
            seen.add(k)
            out.append(x)
    return out


args = sys.argv[1:]
out_root = os.path.normpath(os.path.join(os.getcwd(), "..", "20-video"))
if "--ra" in args:
    k = args.index("--ra")
    out_root = os.path.abspath(args[k + 1])
    del args[k : k + 2]

for vid in args:
    sc = json.load(open(os.path.join("src", "videos", vid, "script.json"), encoding="utf-8"))
    seo = sc["seo"]
    name = f"{sc['so']:02d}-{sc['slug']}"
    dest = os.path.join(out_root, name)
    os.makedirs(dest, exist_ok=True)
    kw = seo["tu_khoa"]
    title = seo["tieu_de"]
    tags_h = uniq(seo["hashtag"] + [NHOM_TAG.get(sc["nhom"], "#NhaDat")] + BASE_TAGS)
    pts = seo["y"]
    src = sc["nguon"]

    fb = "\n".join(
        [f"{title}", "", seo["mo_ta"], ""]
        + [f"✅ {p}" for p in pts]
        + ["", f"📌 {CTA}", "", f"Nguồn: {src}.", "Thông tin tham khảo, không thay cho tư vấn pháp lý.", "", " ".join(tags_h[:5])]
    )
    yt_title = f"{title} #shorts"
    if len(yt_title) > 100:
        yt_title = title[:100]
    yt_desc = "\n".join(
        [f"{seo['mo_ta']}", ""]
        + [f"• {p}" for p in pts]
        + ["", f"👉 {CTA}", "", f"Nguồn: {src}.", "Video mang tính tham khảo, không thay cho tư vấn pháp lý. Giọng đọc tạo bằng AI.", "", " ".join(["#shorts"] + tags_h[:2])]
    )
    words = uniq([kw] + seo["tu_khoa_phu"] + [plain(kw)] + [plain(x) for x in seo["tu_khoa_phu"][:4]] + ["bất động sản", "pháp lý nhà đất", "kinh nghiệm mua nhà", CHANNEL, plain(CHANNEL)])
    yt_tags = []
    for w in words:
        if len(", ".join(yt_tags + [w])) > 480:
            break
        yt_tags.append(w)
    # TikTok search reads the first line: add the main keyword only when the title does not already carry it
    # add the keyword only when the title lacks at least two of its words (avoids "X | X" near-repeats)
    missing = set(re.findall(r"\w+", kw.lower())) - set(re.findall(r"\w+", title.lower()))
    first = title if len(missing) < 2 else f"{title} | {kw}"
    tk = "\n".join(
        [first, "", seo["mo_ta"], "", f"👉 {CTA}", "", " ".join(uniq(tags_h[:5] + ["#LearnOnTikTok"]))]
    )
    kit = {
        "so": sc["so"],
        "nhom": sc["nhom"],
        "chu_de": strip_marks(sc["tieu_de"]),
        "tu_khoa": kw,
        "video": f"{name}.mp4",
        "bia": f"{name}-bia.jpg",
        "facebook_reels": {"caption": fb, "hashtag": tags_h[:5], "tu_khoa": [kw] + seo["tu_khoa_phu"][:4]},
        "youtube_shorts": {"tieu_de": yt_title, "mo_ta": yt_desc, "tag": yt_tags},
        "tiktok": {"caption": tk, "hashtag": uniq(tags_h[:5] + ["#LearnOnTikTok"]), "tu_khoa": [kw] + seo["tu_khoa_phu"][:3]},
    }
    json.dump(kit, open(os.path.join(dest, "dang-bai.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    md = f"""# {sc['so']:02d}. {strip_marks(sc['tieu_de'])}

Nhóm: **{sc['nhom']}** · Video: `{name}.mp4` · Ảnh bìa: `{name}-bia.jpg` · Từ khoá chính: **{kw}**

## Facebook Reels

Caption:

```
{fb}
```

Từ khoá (gõ vào phần chủ đề hoặc để Facebook tự nhận): {", ".join([kw] + seo["tu_khoa_phu"][:4])}

## YouTube Shorts

Tiêu đề ({len(yt_title)} ký tự):

```
{yt_title}
```

Mô tả:

```
{yt_desc}
```

Thẻ tag ({len(", ".join(yt_tags))} ký tự, dán vào ô Thẻ):

```
{", ".join(yt_tags)}
```

## TikTok

Caption:

```
{tk}
```

Từ khoá tìm kiếm đã nằm trong dòng đầu caption, trong lời đọc và chữ trên hình: {", ".join([kw] + seo["tu_khoa_phu"][:3])}

## Ghi chú khi đăng

- Ảnh bìa: chọn `{name}-bia.jpg` (1080×1920). Trên YouTube Shorts chọn khung bìa trong ứng dụng hoặc tải ảnh lên nếu tài khoản cho phép.
- {NOTE_AI}
- Ghim bình luận đầu: "Anh chị đang gặp trường hợp nào? Để lại bình luận, kênh sẽ làm video giải đáp."
"""
    open(os.path.join(dest, "dang-bai.md"), "w", encoding="utf-8").write(md)
    print(f"{name}: FB {len(fb)} · YT tiêu đề {len(yt_title)}, tag {len(', '.join(yt_tags))} · TikTok {len(tk)} ký tự")

# index of every video that has a posting kit
rows = []
for name in sorted(os.listdir(out_root)):
    p = os.path.join(out_root, name, "dang-bai.json")
    if not re.match(r"\d\d-", name) or not os.path.exists(p):
        continue
    k = json.load(open(p, encoding="utf-8"))
    rows.append((name, k))
with open(os.path.join(out_root, "dang-bai.csv"), "w", encoding="utf-8-sig", newline="") as f:
    w = csv.writer(f)
    w.writerow(["video", "anh_bia", "nen_tang", "tieu_de", "caption_mo_ta", "hashtag", "tag_tu_khoa"])
    for name, k in rows:
        w.writerow([k["video"], k["bia"], "Facebook Reels", "", k["facebook_reels"]["caption"], " ".join(k["facebook_reels"]["hashtag"]), ", ".join(k["facebook_reels"]["tu_khoa"])])
        w.writerow([k["video"], k["bia"], "YouTube Shorts", k["youtube_shorts"]["tieu_de"], k["youtube_shorts"]["mo_ta"], "", ", ".join(k["youtube_shorts"]["tag"])])
        w.writerow([k["video"], k["bia"], "TikTok", "", k["tiktok"]["caption"], " ".join(k["tiktok"]["hashtag"]), ", ".join(k["tiktok"]["tu_khoa"])])
print(f"dang-bai.csv: {len(rows)} video")


def seconds(mp4):
    import subprocess
    try:
        r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp4], capture_output=True, text=True)
        return float(r.stdout.strip())
    except (ValueError, OSError):
        return None


lines = [
    "# 20 video dọc vẽ tay · kênh Vũ Trọng Khải",
    "",
    "Mỗi thư mục có: video MP4 (1080×1920, 30 khung/giây), ảnh bìa JPG (1080×1920), `dang-bai.md` (caption, hashtag,",
    "thẻ tag và từ khoá cho Facebook Reels, YouTube Shorts, TikTok, chép dùng ngay) và `dang-bai.json` (cùng nội dung,",
    "cho công cụ đăng tự động). `dang-bai.csv` gom cả 20 video, mỗi video 3 dòng (một dòng một nền tảng).",
    "",
    "| Số | Nhóm | Chủ đề | Thời lượng | Thư mục |",
    "|---:|---|---|---:|---|",
]
for name, k in rows:
    sec = seconds(os.path.join(out_root, name, k["video"]))
    t = "{}:{:02d}".format(*divmod(round(sec), 60)) if sec else "chưa xuất"
    lines.append(f"| {k.get('so', name[:2])} | {k.get('nhom', '')} | {k.get('chu_de', '')} | {t} | `{name}/` |")
lines += [
    "",
    "## Đăng thế nào",
    "",
    "- Thứ tự gợi ý: đăng theo số, mỗi ngày 1 video. Số đã xếp xen kẽ 5 nhóm (pháp lý, tiền, cảnh báo, hướng dẫn,",
    "  kiến thức) nên kênh không bị lặp một chủ đề nhiều ngày liền.",
    "- Cùng một video đăng cả 3 nền tảng, mỗi nơi dùng đúng phần caption của nơi đó trong `dang-bai.md`.",
    "- Ảnh bìa: anh duyệt từng bìa trước khi đăng. TikTok và Facebook Reels chọn ảnh bìa khi đăng; YouTube Shorts",
    "  chọn khung trong ứng dụng hoặc tải ảnh lên nếu tài khoản cho phép.",
    "- Giọng đọc tạo bằng AI: bật nhãn nội dung AI trên TikTok, Facebook khai báo nếu được hỏi.",
    "- Nội dung pháp lý cập nhật theo luật hiện hành tại tháng 12/2026 (nguồn ghi ở cuối video và trong caption).",
    "  Khi luật đổi, video liên quan cần làm lại.",
    "- Ghim bình luận đầu để gom câu hỏi, lấy câu hỏi hay làm video tiếp theo.",
]
open(os.path.join(out_root, "DANH-SACH.md"), "w", encoding="utf-8").write("\n".join(lines) + "\n")
print(f"DANH-SACH.md: {len(rows)} video")
