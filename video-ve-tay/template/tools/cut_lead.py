"""Cuts the lead-in word ("Vâng.") off the front of a TTS clip.

Finds the lead-in word (a first run of sound, 150–600 ms long, starting within 350 ms) and the silence
of at least 100 ms after it, and cuts just before the sound that follows. Fails (AssertionError) when
the clip does not look like word, pause, sentence: the caller then asks for another reading.

usage: python -I cut_lead.py IN.wav OUT.wav
"""
import sys
import wave

import numpy as np


def cut_lead(src, dst):
    with wave.open(src) as w:
        sr = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16)
    f = sr // 100
    env = np.array([np.abs(x[i : i + f]).max() for i in range(0, len(x) - f, f)], float)
    db = 20 * np.log10(env / env.max() + 1e-9)
    loud = db > -35
    # the lead-in word is the first loud run of at least 150 ms (a click under 80 ms before it is skipped),
    # followed by at least 100 ms of quiet
    n = len(loud)
    i = 0
    while True:
        while i < n and not loud[i]:
            i += 1
        start = i
        while i < n and loud[i]:
            i += 1  # end of this loud run
        if i >= n or (i - start) >= 15:
            break
        assert (i - start) < 8, (src, "lời mồi quá ngắn", start, i)  # 80–150 ms: a short word, not a click
    j = i
    while j < n and not loud[j]:
        j += 1  # end of the pause after it
    assert (i - start) >= 15 and (j - i) >= 10 and j < n, (src, start, i, j)
    # a one-syllable lead-in lasts 200–450 ms; a longer first run means it ran into the sentence's
    # first words without a pause, and cutting at the next pause would drop those words
    assert (i - start) <= 60, (src, "lời mồi dính vào câu", start, i)
    # the voice starts at once (0–100 ms); a first run that starts after 350 ms is the sentence itself,
    # after a lead-in too quiet to register (measured 2026-12-17: the sentence starts at 540 ms or later)
    assert start <= 35, (src, "không thấy lời mồi ở đầu", start, i)
    cut = max(0, (j - 3) * f)
    with wave.open(dst, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(x[cut:].copy().tobytes())
    return cut / sr, (j - i) * 10


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    secs, gap = cut_lead(sys.argv[1], sys.argv[2])
    print(sys.argv[1].replace("\\", "/").split("/")[-1], "cắt %.2f s đầu, lặng %d ms" % (secs, gap))
