"""Listens to every TTS clip with a speech recogniser and compares it with the script.

Marks "KIỂM" where the first words heard differ from the script (a clipped first consonant shows up
here) or where much of the sentence is missing. Listen to the marked clips before deciding: the
recogniser also mishears names and numbers that the voice reads well.

Needs faster-whisper and its model in the Hugging Face cache (local_files_only; nothing is downloaded).

usage: python -I asr_check.py SCRIPT.json CLIP_DIR [--chi s05,s06] [--model NAME]
"""
import argparse
import difflib
import json
import re
import sys
import time
import unicodedata
import wave

import numpy as np
from scipy.signal import resample_poly

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")
ap = argparse.ArgumentParser()
ap.add_argument("script")
ap.add_argument("clip_dir")
ap.add_argument("--chi", default="")
ap.add_argument("--model", default="mobiuslabsgmbh/faster-whisper-large-v3-turbo")
args = ap.parse_args()

from faster_whisper import WhisperModel  # noqa: E402

S = json.load(open(args.script, encoding="utf-8"))["sentences"]
only = {s.strip() for s in args.chi.split(",") if s.strip()}
if only:
    S = [s for s in S if s["id"] in only]


# the recogniser writes numbers as digits ("Bước 1", "2024") where the script spells them out
UNIT = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"]
SAME = {"tư": "bốn", "lăm": "năm", "mốt": "một", "lẻ": "linh", "ngàn": "nghìn"}


def read3(n, full):
    h, t, u = n // 100, n // 10 % 10, n % 10
    out = []
    if full or h:
        out += [UNIT[h], "trăm"]
    if t == 0:
        if u and out:
            out.append("linh")
    elif t == 1:
        out.append("mười")
    else:
        out += [UNIT[t], "mươi"]
    if u or not out:
        out.append(UNIT[u])
    return out


def say_number(s):
    n = int(s)
    if n == 0:
        return ["không"]
    parts, big = [], ["", "nghìn", "triệu", "tỷ"]
    groups = []
    while n:
        groups.append(n % 1000)
        n //= 1000
    for i in range(len(groups) - 1, -1, -1):
        g = groups[i]
        if g:
            parts += read3(g, i < len(groups) - 1) + ([big[i]] if big[i] else [])
    return parts


def words(t):
    t = unicodedata.normalize("NFC", t.lower())
    # units the recogniser writes as symbols ("200m2", "5%")
    t = re.sub(r"(\d)\s*(?:m2|m²)", r"\1 mét vuông", t)
    t = re.sub(r"(\d)\s*%", r"\1 phần trăm", t)
    t = re.sub(r"(\d)\s*km\b", r"\1 ki lô mét", t)
    out = []
    for w in re.findall(r"[^\W_]+", t):
        if w.isdigit() and len(w) <= 12:
            out += say_number(w)
        else:
            out.append(w)
    return [SAME.get(w, w) for w in out]


t0 = time.time()
m = WhisperModel(args.model, device="cpu", compute_type="int8", local_files_only=True)
print("nạp mô hình", round(time.time() - t0), "s", flush=True)
flagged = []
scores = []
for s in S:
    with wave.open(f"{args.clip_dir}/{s['id']}.wav") as w:
        sr = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    x = resample_poly(x, 16000, sr).astype(np.float32)
    # a little silence on both sides: the recogniser drops a first sound that starts at sample 0
    x = np.concatenate([np.zeros(9600, np.float32), x, np.zeros(16000, np.float32)])
    segs, _ = m.transcribe(x, language="vi", beam_size=5, vad_filter=False)
    heard = " ".join(seg.text.strip() for seg in segs)
    a, b = words(s["tts"]), words(heard)
    bad = a[:2] != b[:2] or len(b) < 0.8 * len(a)
    if bad:
        flagged.append(s["id"])
    # how close the take is: the first words count most (a clipped start is the usual fault)
    score = difflib.SequenceMatcher(None, a, b).ratio() + (0.5 if a[:2] == b[:2] else 0)
    scores.append(f"{s['id']}={score:.3f}")
    print(f"{s['id']} {'KIỂM' if bad else '    '} | {s['tts']}\n          > {heard}", flush=True)
print("điểm:", ", ".join(scores))
print("cần nghe lại:", ", ".join(flagged) if flagged else "không có")
