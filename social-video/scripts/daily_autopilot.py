#!/usr/bin/env python3
"""Daily Autopilot cho kênh Góc Nhìn Đa Chiều (chạy trên GitHub Actions / Linux).
- Chế độ --test-tts: chạy nhanh 2 câu mẫu bằng VieNeu-TTS để kiểm tra cài đặt giọng đọc.
- Chế độ mặc định (daily):
  1. Đọc tin RSS tài chính 24h mới nhất (VnExpress Kinh doanh, CoinDesk, Kitco).
  2. Dùng GEMINI_API_KEY chọn chủ đề hay nhất + viết brief.json, script.json, prompts.json, post.json.
  3. Tạo giọng đọc bằng VieNeu-TTS (giọng Thanh Bình, tự fallback edge-tts nếu thiếu).
  4. Gửi báo cáo + caption duyệt về Telegram (nếu có TG_BOT_TOKEN & TG_CHAT_ID).
"""
import argparse
import datetime
import json
import os
import re
import subprocess
import sys
import urllib.request
from html import unescape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]  # repo root
SCRIPTS_DIR = Path(__file__).resolve().parent

RSS_FEEDS = [
    ("VnExpress Kinh Doanh", "https://vnexpress.net/rss/kinh-doanh.rss"),
    ("CoinDesk", "https://www.coindesk.com/arc/outboundfeeds/rss/"),
    ("Kitco Gold", "https://www.kitco.com/rss/category/commodities/gold"),
]


def fetch_headlines(max_per_feed: int = 12) -> list[dict]:
    items = []
    for source, url in RSS_FEEDS:
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            xml = urllib.request.urlopen(req, timeout=15).read().decode("utf-8", errors="replace")
            for block in re.findall(r"<item>(.*?)</item>", xml, re.S)[:max_per_feed]:
                def tag(name: str) -> str:
                    m = re.search(rf"<{name}>(.*?)</{name}>", block, re.S)
                    return unescape(re.sub(r"<!\[CDATA\[|\]\]>", "", m.group(1))).strip() if m else ""
                title = tag("title")
                link = tag("link")
                if title:
                    items.append({"source": source, "title": title, "link": link, "pubDate": tag("pubDate")})
        except Exception as e:
            print(f"[WARN] RSS {source} failed: {e}", file=sys.stderr)
    return items


def call_gemini_json(api_key: str, prompt: str, model: str = "gemini-2.5-flash") -> dict:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"responseMimeType": "application/json", "temperature": 0.4},
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    text = data["candidates"][0]["content"]["parts"][0]["text"]
    return json.loads(text)


def notify_telegram(text: str) -> None:
    token = os.environ.get("TG_BOT_TOKEN", "").strip()
    chat_id = os.environ.get("TG_CHAT_ID", "").strip()
    if not token or not chat_id:
        return
    url = f"https://api.telegram.org/bot{token}/sendMessage"
    payload = json.dumps({"chat_id": chat_id, "text": text[:4000]}).encode("utf-8")
    req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"})
    try:
        urllib.request.urlopen(req, timeout=20).read()
        print("[OK] Sent Telegram notification")
    except Exception as e:
        print(f"[WARN] Telegram notify failed: {e}", file=sys.stderr)


def run_tts(script_json: Path, voice_dir: Path, voice: str = "Thanh Bình") -> None:
    cmd = [sys.executable, str(SCRIPTS_DIR / "tts_batch.py"), str(script_json), str(voice_dir), "--voice", voice]
    subprocess.run(cmd, check=True)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--test-tts", action="store_true", help="Chạy test nhanh 2 câu bằng VieNeu-TTS")
    ap.add_argument("--topic", default="", help="Chủ đề cố định (tuỳ chọn)")
    ap.add_argument("--out-dir", default="", help="Thư mục output (mặc định runs/<YYYY-MM-DD>/goc-nhin-da-chieu)")
    args = ap.parse_args()

    today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).strftime("%Y-%m-%d")
    out_dir = Path(args.out_dir) if args.out_dir else (ROOT / "runs" / today / "goc-nhin-da-chieu")
    out_dir.mkdir(parents=True, exist_ok=True)

    if args.test_tts:
        sample = {
            "lines": [
                {"id": "n1", "text_tts": "Chào mừng anh đến với Góc Nhìn Đa Chiều chạy tự động trên GitHub Actions."},
                {"id": "n2", "text_tts": "Giọng đọc VieNeu Tê Tê Ét đang hoạt động ổn định trên máy chủ Linux."},
            ]
        }
        script_path = out_dir / "script.json"
        script_path.write_text(json.dumps(sample, ensure_ascii=False, indent=2), encoding="utf-8")
        run_tts(script_path, out_dir / "voice")
        print(f"[DONE] Test TTS OK -> {out_dir / 'voice'}")
        return

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        msg = (
            "[SKIP] Chưa cấu hình GEMINI_API_KEY trong GitHub Secrets.\n"
            "Vào Repo -> Settings -> Secrets and variables -> Actions -> New repository secret:\n"
            "  Name: GEMINI_API_KEY\n"
            "  Value: API key từ https://aistudio.google.com/apikey"
        )
        print(msg)
        notify_telegram(msg)
        return

    headlines = fetch_headlines()
    print(f"[1/3] Fetched {len(headlines)} RSS headlines")

    topic_hint = f"Chủ đề bắt buộc hôm nay: {args.topic}" if args.topic else "Chọn 1 chủ đề hấp dẫn nhất (ưu tiên: vàng, bitcoin, lãi suất, vĩ mô, BĐS, chứng khoán)."
    prompt = f"""Bạn là biên tập viên kênh tài chính tiếng Việt 'Góc Nhìn Đa Chiều' (video dọc 9:16, ~2.5 phút).
{topic_hint}
Quy tắc bắt buộc:
- Không đưa khuyến nghị mua/bán, không dự báo giá mục tiêu. Luôn có ít nhất 2 ý 'Mặt khác' nêu rủi ro.
- Viết phần text_tts đọc tự nhiên (viết phiên âm tên tiếng Anh/viết tắt, viết số bằng chữ hoặc rõ ràng).
- Trả về đúng JSON gồm 4 khóa:
  1. "brief": {{"title", "topic", "angle", "facts": [{{"value", "detail", "source"}}], "counterpoints": [...]}}
  2. "script": {{"lines": [{{"id": "s01", "chapter": "...", "text_display": "...", "text_tts": "...", "visual": "..."}}]}} (18-24 câu súc tích)
  3. "prompts": [{{"id": "img01", "line_ids": ["s01"], "prompt": "English cutout prompt on solid #00FF00 green background, no text"}}] (6-8 ảnh)
  4. "post": {{"youtube": {{"title", "description", "tags": [...]}}, "facebook": {{"title", "description"}}, "tiktok": {{"caption"}}}}

Danh sách tin 24h qua:
{json.dumps(headlines[:35], ensure_ascii=False)}
"""
    print("[2/3] Calling Gemini to generate daily brief, script, prompts & post...")
    result = call_gemini_json(api_key, prompt)

    for key in ("brief", "script", "prompts", "post"):
        if key in result:
            (out_dir / f"{key}.json").write_text(json.dumps(result[key], ensure_ascii=False, indent=2), encoding="utf-8")

    print("[3/3] Synthesizing Vietnamese voiceover with VieNeu-TTS...")
    run_tts(out_dir / "script.json", out_dir / "voice")

    title = result.get("brief", {}).get("title", today)
    timing = json.loads((out_dir / "voice" / "timing.json").read_text(encoding="utf-8"))
    summary = (
        f"Góc Nhìn Đa Chiều ({today})\n"
        f"Chủ đề: {title}\n"
        f"Thời lượng giọng: {timing.get('total')}s ({len(timing.get('lines', []))} câu)\n"
        f"Đã xuất script.json + voice WAV + post.json lên GitHub Actions Artifacts."
    )
    print(summary)
    notify_telegram(summary)


if __name__ == "__main__":
    main()
