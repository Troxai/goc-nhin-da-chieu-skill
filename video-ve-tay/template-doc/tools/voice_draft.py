"""Draft voice timing, before the TTS: lets the drawing, camera and music be built and previewed first.

Estimates how long each sentence takes to read, writes silent clips of those lengths and lays them out
with voice_track.py, so the timing file has the same pauses the real voice will get. The track it
writes is silent. Before the final render, record the voice (tts_gen.py) and run voice_track.py on it.

Estimate measured on the Thanh Bình voice (38 sentences, mean error 0.2 s):
  seconds = 0.37 + 0.1835 x syllables + 0.135 x commas/colons

usage: python -I voice_draft.py SCRIPT.json OUT.wav OUT_TIMING.json
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import wave

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")
script, out_wav, out_json = sys.argv[1:4]
SR = 48000
sents = json.load(open(script, encoding="utf-8"))["sentences"]
tmp = tempfile.mkdtemp(prefix="giong_tam_")
try:
    for s in sents:
        text = s.get("tts") or s["text"]
        syl = len(re.findall(r"[^\W_]+", text))
        pun = len(re.findall(r"[,:;]", text))
        secs = 0.372 + 0.1835 * syl + 0.135 * pun
        with wave.open(os.path.join(tmp, s["id"] + ".wav"), "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes(np.zeros(int(secs * SR), np.int16).tobytes())
    track = os.path.join(os.path.dirname(os.path.abspath(__file__)), "voice_track.py")
    subprocess.run([sys.executable, "-I", track, script, tmp, out_wav, out_json], check=True)
finally:
    shutil.rmtree(tmp, ignore_errors=True)
print("giọng tạm (im lặng): thay bằng giọng thật trước khi xuất bản cuối")
