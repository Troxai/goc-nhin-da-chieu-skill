"""Reads every sentence of the script with the TTS service (OpenAI-compatible /audio/speech).

The service settings come from the environment or, when they are not set there, from the file
.env.tts in the project folder (TTS_BASE, TTS_KEY, TTS_MODEL, TTS_VOICE; KEY=VALUE lines). The key
goes to curl through a temporary header file that is deleted at the end, never on the command line.
Clips that already exist are kept, so a run that stopped half way can simply be started again.

Some voices clip the first consonant of a sentence. For those sentences, --moi reads "Vâng. " in
front of the sentence and cuts that word off again (cut_lead.py), which keeps the first sound whole.

usage: python -I tts_gen.py SCRIPT.json OUT_DIR [--song-song 3] [--chi s05,s06] [--moi] [--lam-lai]
  --song-song N  requests at a time
  --chi IDS      only these sentences
  --moi          lead-in word "Vâng. " read and cut off (see above)
  --moi-tu WORD  another lead-in word (a second try gets a fresh reading, e.g. "Dạ.")
  --lam-lai      read again even if the clip exists
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
import wave
from concurrent.futures import ThreadPoolExecutor

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cut_lead import cut_lead  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument("script")
ap.add_argument("out_dir")
ap.add_argument("--song-song", type=int, default=3)
ap.add_argument("--chi", default="")
ap.add_argument("--moi", action="store_true")
ap.add_argument("--moi-tu", default="Vâng.")
ap.add_argument("--lam-lai", action="store_true")
args = ap.parse_args()

NEED = ("TTS_BASE", "TTS_KEY", "TTS_MODEL", "TTS_VOICE")
cfg = {k: os.environ.get(k, "") for k in NEED}
env_file = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env.tts")
if not all(cfg.values()) and os.path.exists(env_file):
    for line in open(env_file, encoding="utf-8"):
        k, sep, v = line.strip().partition("=")
        if sep and k.strip() in NEED and not cfg[k.strip()]:
            cfg[k.strip()] = v.strip().strip('"').strip("'")
missing = [k for k in NEED if not cfg[k]]
if missing:
    sys.exit(f"thiếu {', '.join(missing)}: ghi vào .env.tts trong thư mục dự án (KEY=VALUE), hỏi anh nếu chưa có")

sents = json.load(open(args.script, encoding="utf-8"))["sentences"]
only = {s.strip() for s in args.chi.split(",") if s.strip()}
if only:
    sents = [s for s in sents if s["id"] in only]
    unknown = only - {s["id"] for s in sents}
    if unknown:
        sys.exit(f"không có câu {', '.join(sorted(unknown))} trong kịch bản")
os.makedirs(args.out_dir, exist_ok=True)
tmp = tempfile.mkdtemp(prefix="tts_")
hdr = os.path.join(tmp, "hdr.txt")
with open(hdr, "w", encoding="utf-8") as f:
    f.write("Authorization: Bearer " + cfg["TTS_KEY"] + "\nContent-Type: application/json\n")


# lead-in words for a retry: each one syllable of at least 150 ms followed by a clear pause
OTHER_LEADS = ["Được.", "Rồi.", "Xong."]


def one(s):
    out = os.path.join(args.out_dir, s["id"] + ".wav")
    if not args.lam_lai and os.path.exists(out) and os.path.getsize(out) > 1000:
        return s["id"], "có sẵn", 0
    # --moi: lead-in words to try in turn (each request is a fresh reading; another word also avoids a
    # repeated one); the last try has no lead-in at all, so every sentence still gets a clip and asr_check
    # judges its first word
    if args.moi:
        leads = [args.moi_tu] + [w for w in OTHER_LEADS + ["Vâng."] if w != args.moi_tu][:2] + [None]
    else:
        leads = [None]
    req = os.path.join(tmp, s["id"] + ".json")
    part = os.path.join(tmp, s["id"] + ".part.wav")
    li = 0
    for attempt in range(6):
        lead = leads[min(li, len(leads) - 1)]
        text = (lead + " " + s["tts"]) if lead else s["tts"]
        with open(req, "w", encoding="utf-8") as f:
            json.dump({"model": cfg["TTS_MODEL"], "voice": cfg["TTS_VOICE"], "input": text, "response_format": "wav"},
                      f, ensure_ascii=False)
        t = time.time()
        r = subprocess.run(["curl", "-s", "-m", "400", "-o", part, "-w", "%{http_code}",
                            "-H", "@" + hdr, "--data-binary", "@" + req, cfg["TTS_BASE"].rstrip("/") + "/audio/speech"],
                           capture_output=True, text=True)
        code = r.stdout.strip()
        if code == "200" and os.path.exists(part) and os.path.getsize(part) > 1000:
            if lead:
                try:
                    cut_lead(part, out)
                except AssertionError:
                    print(s["id"], f"không tách được lời mồi “{lead}”, thử cách khác", flush=True)
                    li += 1
                    continue
            else:
                shutil.copyfile(part, out)
            how = "ok" if lead == leads[0] else "ok (" + (lead or "không mồi") + ")"
            return s["id"], how, round(time.time() - t)
        msg = open(part, "rb").read()[:200].decode("utf-8", "replace") if os.path.exists(part) else r.stderr[:200]
        print(s["id"], "lỗi", code, msg, flush=True)
        time.sleep(10 * (attempt + 1))
    return s["id"], "HỎNG", 0


t0 = time.time()
failed = []
try:
    with ThreadPoolExecutor(args.song_song) as ex:
        for sid, st, secs in ex.map(one, sents):
            if st == "HỎNG":
                failed.append(sid)
            dur = ""
            p = os.path.join(args.out_dir, sid + ".wav")
            if os.path.exists(p):
                with wave.open(p) as w:
                    dur = "%.2f s" % (w.getnframes() / w.getframerate())
            print(sid, st, secs, "s gọi ·", dur, "· tổng", round(time.time() - t0), "s", flush=True)
finally:
    shutil.rmtree(tmp, ignore_errors=True)
if failed:
    sys.exit("không đọc được: " + ", ".join(failed))
