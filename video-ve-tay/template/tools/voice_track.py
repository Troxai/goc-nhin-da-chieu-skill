"""Lays the sentence clips on one voice track and writes the timing the drawing follows.

Each clip is trimmed to its speech (a little air kept on both sides), then placed after
a pause that depends on where it sits: inside a scene, after a question, between the items
of a list, or at the start of a new scene (the camera travels during that pause).

From SCRIPT.json it reads, besides "sentences" (id, canh, text):
  "nhip": {"canh": {"B": 0.25}, "cau": {"s12": 0.3}}  extra pause in seconds before a scene,
          or before one sentence, when the drawing needs more time than the words give
  "nhip": {"cuoi": 5}                                  seconds after the last sentence (default 3.4):
          more when the last sentence has its own drawing, so the camera can still pull back
          and hold the whole board
  "liet_ke": true on a sentence                       it is an item of a list read one by one

usage: python -I voice_track.py SCRIPT.json CLIP_DIR OUT.wav OUT_TIMING.json
"""
import json
import sys
import wave

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")

script, clip_dir, out_wav, out_json = sys.argv[1:5]
FPS = 30
SR = 48000
LEAD = 0.7          # s before the first sentence
IN_SCENE = 0.30     # s between sentences of one scene
AFTER_Q = 0.48      # after a question or a colon-led line
LIST = 0.36         # between the items of the closing checklist
NEW_SCENE = 0.95    # s before the first sentence of a new scene
TAIL = 3.4          # s after the last sentence (final pull-out, music fades)
SCRIPT = json.load(open(script, encoding="utf-8"))
sents = SCRIPT["sentences"]
# extra pause before a scene (s), when its drawing needs more room than the words give
EXTRA = SCRIPT.get("nhip", {}).get("canh", {})
# extra pause before a sentence (s)
EXTRA_SENT = SCRIPT.get("nhip", {}).get("cau", {})


def load(path):
    with wave.open(path) as w:
        assert w.getframerate() == SR and w.getnchannels() == 1 and w.getsampwidth() == 2, path
        return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768


def trim(x):
    hop = SR // 100
    env = np.sqrt(np.convolve(x ** 2, np.ones(hop) / hop, "same"))
    db = 20 * np.log10(env + 1e-9)
    on = np.where(db > db.max() - 40)[0]
    a = max(0, on[0] - int(0.03 * SR))
    b = min(len(x), on[-1] + int(0.07 * SR))
    y = x[a:b].copy()
    f = int(0.012 * SR)
    y[:f] *= np.linspace(0, 1, f)
    y[-f:] *= np.linspace(1, 0, f)
    return y


clips = [trim(load(f"{clip_dir}/{s['id']}.wav")) for s in sents]
t = LEAD
timing = []
for i, (s, c) in enumerate(zip(sents, clips)):
    if i > 0:
        prev = sents[i - 1]
        if s["canh"] != prev["canh"]:
            t += NEW_SCENE + EXTRA.get(s["canh"], 0)
        elif prev["text"].rstrip().endswith("?") or ":" in prev["text"][:24]:
            t += AFTER_Q
        elif s.get("liet_ke") and prev.get("liet_ke"):
            t += LIST
        else:
            t += IN_SCENE
        t += EXTRA_SENT.get(s["id"], 0)
    timing.append({"id": s["id"], "canh": s["canh"], "start": round(t * FPS, 2), "end": round((t + len(c) / SR) * FPS, 2)})
    t += len(c) / SR
total = t + float(SCRIPT.get("nhip", {}).get("cuoi", TAIL))

track = np.zeros(int(total * SR) + 1, np.float32)
for tm, c in zip(timing, clips):
    a = int(round(tm["start"] / FPS * SR))
    track[a:a + len(c)] += c
with wave.open(out_wav, "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((np.clip(track, -1, 1) * 32767).astype(np.int16).tobytes())

scenes = []
for tm in timing:
    if not scenes or scenes[-1]["canh"] != tm["canh"]:
        scenes.append({"canh": tm["canh"], "start": tm["start"], "end": tm["end"]})
    scenes[-1]["end"] = tm["end"]
json.dump({"fps": FPS, "frames": int(np.ceil(total * FPS)), "sentences": timing, "scenes": scenes},
          open(out_json, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("voice", round(total, 2), "s ·", len(timing), "câu")
for sc in scenes:
    print(" ", sc["canh"], round(sc["start"] / FPS, 2), "→", round(sc["end"] / FPS, 2), "s")
